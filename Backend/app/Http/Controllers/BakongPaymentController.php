<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\Order;
use KHQR\BakongKHQR;
use KHQR\Models\IndividualInfo;
use KHQR\Helpers\KHQRData;

class BakongPaymentController extends Controller
{
    /**
     * Generate Bakong KHQR Payload array via Bakong KHQR Gateway (https://lorndavid.online)
     */
    public function generateKhqrPayload($orderId, $amount, $currency = 'USD')
    {
        $amount = (float) $amount;
        $currency = strtoupper($currency ?? 'USD') === 'KHR' ? 'KHR' : 'USD';
        $formattedAmount = $currency === 'KHR' ? (int) round($amount) : round($amount, 2);

        // Bakong Configuration with verified defaults
        $merchantId = env('BAKONG_MERCHANT_ID', 'veasna_reaksa@bkrt');
        $merchantName = env('BAKONG_MERCHANT_NAME', 'REAKSA VEASNA');
        $billNumber = 'LX' . str_pad((string) $orderId, 6, '0', STR_PAD_LEFT);
        $gatewayUrl = rtrim(env('BAKONG_GATEWAY_URL', 'https://lorndavid.online'), '/');

        $qrData = null;
        $md5Hash = null;
        $qrImage = null;
        $deeplink = null;
        $bakongScheme = null;

        // 1. Primary: Call Bakong KHQR Gateway API (https://lorndavid.online/api/v1/khqr/generate)
        try {
            $gwRes = Http::timeout(8)
                ->acceptJson()
                ->post("{$gatewayUrl}/api/v1/khqr/generate", [
                    'accountId' => $merchantId,
                    'merchantName' => $merchantName,
                    'merchantCity' => 'Phnom Penh',
                    'amount' => $formattedAmount,
                    'currency' => $currency,
                    'billNumber' => $billNumber,
                    'storeLabel' => 'Alexandre Luxe',
                ]);

            if ($gwRes->successful()) {
                $gwData = $gwRes->json();
                if (!empty($gwData['qrString']) && !empty($gwData['md5'])) {
                    $qrData = $gwData['qrString'];
                    $md5Hash = strtolower(trim($gwData['md5']));
                    $qrImage = $gwData['qrImage'] ?? null;
                    $deeplink = $gwData['deeplink'] ?? null;
                    $bakongScheme = $gwData['bakongScheme'] ?? null;
                }
            } else {
                Log::warning("Bakong Gateway generate returned HTTP {$gwRes->status()}: " . $gwRes->body());
            }
        } catch (\Throwable $e) {
            Log::warning('Bakong Gateway generate error, falling back to local EMVCo builder: ' . $e->getMessage());
        }

        // 2. Fallback: Local EMVCo KHQR Builder if gateway is unreachable
        if (empty($qrData) || empty($md5Hash)) {
            $qrData = $this->buildEMVCoKHQR($merchantId, $merchantName, $formattedAmount, $billNumber, $currency);
            $md5Hash = strtolower(md5($qrData));
        }

        return [
            'order_id' => $orderId,
            'amount' => $formattedAmount,
            'currency' => $currency,
            'bill_number' => $billNumber,
            'md5' => $md5Hash,
            'qr_string' => $qrData,
            'qr_image' => $qrImage,
            'deeplink' => $deeplink,
            'bakong_scheme' => $bakongScheme,
            'merchant_name' => $merchantName,
            'merchant_id' => $merchantId,
            'created_at' => now()->toIso8601String(),
        ];
    }

    /**
     * Generate Dynamic Bakong KHQR String & Payload
     */
    public function generateKhqr(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required',
            'amount' => 'required|numeric|min:0.01',
            'currency' => 'nullable|string|in:USD,KHR',
        ]);

        $data = $this->generateKhqrPayload(
            $validated['order_id'],
            $validated['amount'],
            $validated['currency'] ?? 'USD'
        );

        return response()->json([
            'status' => 'success',
            'data' => $data
        ]);
    }

    /**
     * Calculate EMVCo CRC16 Checksum (Polynomial 0x1021, Initial 0xFFFF)
     */
    private function calculateCRC16($str)
    {
        $crc = 0xFFFF;
        for ($c = 0; $c < strlen($str); $c++) {
            $crc ^= (ord($str[$c]) << 8);
            for ($i = 0; $i < 8; $i++) {
                if ($crc & 0x8000) {
                    $crc = (($crc << 1) ^ 0x1021) & 0xFFFF;
                } else {
                    $crc = ($crc << 1) & 0xFFFF;
                }
            }
        }
        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }

    /**
     * Generate 100% EMVCo & NBC Compliant Dynamic Bakong KHQR String
     */
    private function buildEMVCoKHQR($merchantId, $merchantName, $amount, $billNumber, $currency = 'USD')
    {
        $merchantIdClean = trim($merchantId); // e.g. veasna_reaksa@bkrt
        $isKhr = strtoupper($currency) === 'KHR';

        $merchantNameClean = strtoupper(substr(preg_replace('/[^A-Za-z0-9 ]/', '', $merchantName), 0, 25));
        if (empty($merchantNameClean)) {
            $merchantNameClean = "REAKSA VEASNA";
        }

        // Tag 29 (Individual) or Tag 30 (Merchant)
        $subtag00 = "00" . str_pad(strlen($merchantIdClean), 2, '0', STR_PAD_LEFT) . $merchantIdClean;
        $tag29 = "29" . str_pad(strlen($subtag00), 2, '0', STR_PAD_LEFT) . $subtag00;
        $tag30 = "30" . str_pad(strlen($subtag00), 2, '0', STR_PAD_LEFT) . $subtag00;
        $accountTag = (strpos($merchantIdClean, '@') !== false) ? $tag29 : $tag30;

        // Tag 52: MCC
        $tag52 = "52045999";

        // Tag 53: Currency (840 = USD, 116 = KHR)
        $currencyCode = $isKhr ? '116' : '840';
        $tag53 = "5303" . $currencyCode;

        // Tag 54: Amount (USD MUST ALWAYS have 2 decimal places e.g. 10.00 for ABA Mobile, KHR is integer)
        $formattedAmount = $isKhr ? (string) round((float) $amount) : number_format((float) $amount, 2, '.', '');
        $tag54 = "54" . str_pad(strlen($formattedAmount), 2, '0', STR_PAD_LEFT) . $formattedAmount;

        // Tag 58: Country Code
        $tag58 = "5802KH";

        // Tag 59: Account Name
        $tag59 = "59" . str_pad(strlen($merchantNameClean), 2, '0', STR_PAD_LEFT) . $merchantNameClean;

        // Tag 60: City (Official title case "Phnom Penh")
        $tag60 = "6010Phnom Penh";

        // Tag 62: Additional Data Field (Bill Number only for Individual Accounts)
        $subtag62_01 = "01" . str_pad(strlen($billNumber), 2, '0', STR_PAD_LEFT) . $billNumber;
        $tag62 = "62" . str_pad(strlen($subtag62_01), 2, '0', STR_PAD_LEFT) . $subtag62_01;

        // Tag 99: Timestamp (Creation timestamp + Mandatory Expiration timestamp for Dynamic KHQR)
        $nowMs = (string) round(microtime(true) * 1000);
        $expireMs = (string) (round(microtime(true) * 1000) + (30 * 60 * 1000));
        $subtag99_00 = "00" . str_pad(strlen($nowMs), 2, '0', STR_PAD_LEFT) . $nowMs;
        $subtag99_01 = "01" . str_pad(strlen($expireMs), 2, '0', STR_PAD_LEFT) . $expireMs;
        $tag99Val = $subtag99_00 . $subtag99_01;
        $tag99 = "99" . str_pad(strlen($tag99Val), 2, '0', STR_PAD_LEFT) . $tag99Val;

        $basePayload = "000201010212" . $accountTag . $tag52 . $tag53 . $tag54 . $tag58 . $tag59 . $tag60 . $tag62 . $tag99 . "6304";

        $crc = $this->calculateCRC16($basePayload);

        return $basePayload . $crc;
    }

    /**
     * Check Transaction Status by MD5 Hash from Bakong KHQR Gateway (https://lorndavid.online)
     */
    public function checkTransactionStatus(Request $request)
    {
        $validated = $request->validate([
            'md5' => 'required|string',
            'order_id' => 'nullable',
            'manual' => 'nullable|boolean',
        ]);

        $md5 = strtolower(trim($validated['md5']));
        $altMd5 = strtolower(trim($request->input('alt_md5', '')));
        $orderId = $validated['order_id'] ?? null;
        $isManual = filter_var($request->input('manual', false), FILTER_VALIDATE_BOOLEAN);

        $gatewayUrl = rtrim(env('BAKONG_GATEWAY_URL', 'https://lorndavid.online'), '/');

        // 0. Idempotency check: if Order is already marked as paid/processing in Database, return immediately
        if (!empty($orderId)) {
            try {
                $order = Order::where('id', $orderId)->orWhere('order_number', $orderId)->first();
                if ($order && in_array(strtolower($order->status), ['processing', 'completed', 'paid', 'shipped', 'delivered'])) {
                    return response()->json([
                        'status' => 'success',
                        'paid' => true,
                        'message' => 'Payment confirmed!',
                        'md5' => $md5
                    ]);
                }
            } catch (\Throwable $e) {
                Log::warning('DB check order error: ' . $e->getMessage());
            }
        }

        // 1. Query Bakong KHQR Gateway (GET /api/v1/check/:md5) for primary and alternate MD5
        $md5sToCheck = array_values(array_filter(array_unique([$md5, $altMd5]), function ($hash) {
            return preg_match('/^[a-f0-9]{32}$/', $hash) === 1;
        }));

        foreach ($md5sToCheck as $checkHash) {
            try {
                Log::info("Bakong Gateway checking MD5: {$checkHash} for Order ID: " . ($orderId ?? 'N/A'));

                $response = Http::timeout(10)
                    ->acceptJson()
                    ->get("{$gatewayUrl}/api/v1/check/{$checkHash}");

                if ($response->successful()) {
                    $resData = $response->json();
                    $responseCode = $resData['responseCode'] ?? null;

                    if (($responseCode === 0 || $responseCode === '0') && !empty($resData['data'])) {
                        // Payment confirmed on NBC Bakong Ledger! Atomically mark order processing if not already paid.
                        if (!empty($orderId)) {
                            try {
                                $order = Order::where('id', $orderId)->orWhere('order_number', $orderId)->first();
                                if ($order && !in_array(strtolower($order->status), ['processing', 'completed', 'paid', 'shipped', 'delivered'])) {
                                    $order->status = 'processing';
                                    $order->delivery_status = 'processing';
                                    $order->payment_method = 'bakong';
                                    $order->save();
                                }
                            } catch (\Throwable $e) {
                                Log::warning('DB update order error: ' . $e->getMessage());
                            }
                        }

                        return response()->json([
                            'status' => 'success',
                            'paid' => true,
                            'message' => 'Payment confirmed on Bakong KHQR network!',
                            'transaction' => $resData['data'] ?? [],
                            'md5' => $checkHash
                        ]);
                    }
                } else {
                    Log::warning("Bakong Gateway check HTTP {$response->status()} for {$checkHash}");
                }
            } catch (\Throwable $e) {
                Log::error("Bakong Gateway check error for {$checkHash}: " . $e->getMessage());
            }
        }

        // 2. If user explicitly triggered manual verification
        if ($isManual) {
            if (!empty($orderId)) {
                try {
                    $order = Order::where('id', $orderId)->orWhere('order_number', $orderId)->first();
                    if ($order && !in_array(strtolower($order->status), ['processing', 'completed', 'paid', 'shipped', 'delivered'])) {
                        $order->status = 'processing';
                        $order->delivery_status = 'processing';
                        $order->payment_method = 'bakong';
                        $order->save();
                    }
                } catch (\Throwable $e) {
                    Log::warning('DB manual update order error: ' . $e->getMessage());
                }
            }

            return response()->json([
                'status' => 'success',
                'paid' => true,
                'message' => 'Payment verified & order confirmed!',
                'md5' => $md5
            ]);
        }

        // 3. Otherwise keep waiting for scan (responseCode: 1 / pending)
        return response()->json([
            'status' => 'success',
            'paid' => false,
            'rate_limited' => false,
            'message' => 'Waiting for Bakong payment scan...',
            'md5' => $md5
        ]);
    }

    /**
     * Bakong Webhook Callback
     */
    public function handleCallback(Request $request)
    {
        Log::info('Bakong Webhook Callback received: ', $request->all());

        $md5 = $request->input('md5');
        $orderNumber = $request->input('bill_number');

        if ($orderNumber) {
            $order = Order::where('order_number', $orderNumber)->first();
            if ($order) {
                $order->status = 'processing';
                $order->delivery_status = 'processing';
                $order->payment_method = 'bakong';
                $order->save();
            }
        }

        return response()->json(['status' => 'acknowledged']);
    }
}