<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;

class ContactController extends Controller
{
    /**
     * Ensure table exists even if Render deployment skipped manual migration.
     */
    private function ensureTableExists(): void
    {
        if (!Schema::hasTable('contact_messages')) {
            Schema::create('contact_messages', function (Blueprint $table) {
                $table->id();
                $table->string('conversation_key')->index();
                $table->string('sender_role', 20)->default('user');
                $table->string('sender_name')->nullable();
                $table->string('sender_email')->index();
                $table->string('phone')->nullable();
                $table->string('topic')->nullable();
                $table->text('message');
                $table->boolean('is_read')->default(false);
                $table->timestamps();
            });
        }
    }

    /**
     * User submits a contact inquiry or chat message.
     */
    public function store(Request $request)
    {
        $this->ensureTableExists();

        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:180',
            'phone' => 'nullable|string|max:40',
            'topic' => 'nullable|string|max:80',
            'message' => 'required|string|max:4000',
        ]);

        $email = strtolower(trim($validated['email']));
        $msg = ContactMessage::create([
            'conversation_key' => $email,
            'sender_role' => 'user',
            'sender_name' => trim($validated['name']),
            'sender_email' => $email,
            'phone' => $validated['phone'] ?? null,
            'topic' => $validated['topic'] ?? 'general',
            'message' => trim($validated['message']),
            'is_read' => false,
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $msg,
        ], 201);
    }

    /**
     * Fetch chat history for a specific user email.
     */
    public function userThread(Request $request)
    {
        $this->ensureTableExists();

        $email = strtolower(trim((string) $request->query('email', '')));
        if (empty($email)) {
            return response()->json(['status' => 'success', 'data' => []]);
        }

        $messages = ContactMessage::where('conversation_key', $email)
            ->orderBy('created_at', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $messages,
        ]);
    }

    /**
     * Admin: list all user conversations with unread counts and messages.
     */
    public function adminConversations()
    {
        $this->ensureTableExists();

        $all = ContactMessage::orderBy('created_at', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $grouped = [];
        foreach ($all as $msg) {
            $key = $msg->conversation_key;
            if (!isset($grouped[$key])) {
                $grouped[$key] = [
                    'conversation_key' => $key,
                    'customer_name' => $msg->sender_role === 'user' ? ($msg->sender_name ?: $key) : $key,
                    'customer_email' => $msg->sender_email ?: $key,
                    'phone' => $msg->phone,
                    'topic' => $msg->topic ?: 'general',
                    'unread_count' => 0,
                    'last_message' => $msg->message,
                    'last_sender' => $msg->sender_role,
                    'updated_at' => $msg->created_at?->toIso8601String(),
                    'messages' => [],
                ];
            }

            if ($msg->sender_role === 'user') {
                if (!empty($msg->sender_name)) {
                    $grouped[$key]['customer_name'] = $msg->sender_name;
                }
                if (!empty($msg->phone)) {
                    $grouped[$key]['phone'] = $msg->phone;
                }
                if (!empty($msg->topic)) {
                    $grouped[$key]['topic'] = $msg->topic;
                }
                if (!$msg->is_read) {
                    $grouped[$key]['unread_count']++;
                }
            }

            $grouped[$key]['last_message'] = $msg->message;
            $grouped[$key]['last_sender'] = $msg->sender_role;
            $grouped[$key]['updated_at'] = $msg->created_at?->toIso8601String();
            $grouped[$key]['messages'][] = $msg;
        }

        $conversations = array_values($grouped);

        // Enrich with registered user profile avatars
        $emails = array_filter(array_map(fn($c) => $c['customer_email'] ?? null, $conversations));
        $avatarMap = [];
        if (!empty($emails)) {
            $users = User::whereIn('email', $emails)->get(['email', 'avatar']);
            foreach ($users as $u) {
                if (!empty($u->avatar)) {
                    $avatarMap[strtolower(trim($u->email))] = $u->avatar;
                }
            }
        }
        foreach ($conversations as &$conv) {
            $emailKey = strtolower(trim($conv['customer_email'] ?? ''));
            $conv['customer_avatar'] = $avatarMap[$emailKey] ?? null;
        }
        unset($conv);

        usort($conversations, function ($a, $b) {
            return strcmp($b['updated_at'] ?? '', $a['updated_at'] ?? '');
        });

        return response()->json([
            'status' => 'success',
            'data' => $conversations,
        ]);
    }

    /**
     * Admin: send a direct chat reply to a user's conversation.
     */
    public function adminReply(Request $request)
    {
        $this->ensureTableExists();

        $validated = $request->validate([
            'conversation_key' => 'required|string|max:180',
            'message' => 'required|string|max:4000',
            'admin_name' => 'nullable|string|max:120',
        ]);

        $key = strtolower(trim($validated['conversation_key']));

        // Mark existing user messages in this thread as read
        ContactMessage::where('conversation_key', $key)
            ->where('sender_role', 'user')
            ->where('is_read', false)
            ->update(['is_read' => true]);

        $reply = ContactMessage::create([
            'conversation_key' => $key,
            'sender_role' => 'admin',
            'sender_name' => $validated['admin_name'] ?? 'Maison Legacy Concierge',
            'sender_email' => $key,
            'topic' => 'reply',
            'message' => trim($validated['message']),
            'is_read' => true,
        ]);

        return response()->json([
            'status' => 'success',
            'data' => $reply,
        ], 201);
    }

    /**
     * Admin: mark all user messages in a conversation as read.
     */
    public function markRead(string $key)
    {
        $this->ensureTableExists();

        $cleanKey = strtolower(trim(urldecode($key)));
        ContactMessage::where('conversation_key', $cleanKey)
            ->where('sender_role', 'user')
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json(['status' => 'success']);
    }

    /**
     * User: clear their own chat history by email.
     */
    public function clearUserThread(Request $request)
    {
        $this->ensureTableExists();

        $email = strtolower(trim((string) ($request->query('email') ?: $request->input('email', ''))));
        if (empty($email)) {
            return response()->json(['status' => 'error', 'message' => 'Email is required'], 422);
        }

        ContactMessage::where('conversation_key', $email)->delete();

        return response()->json(['status' => 'success', 'message' => 'Chat history cleared']);
    }

    /**
     * Admin: delete/clear an entire client conversation.
     */
    public function clearConversation(string $key)
    {
        $this->ensureTableExists();

        $cleanKey = strtolower(trim(urldecode($key)));
        ContactMessage::where('conversation_key', $cleanKey)->delete();

        return response()->json(['status' => 'success', 'message' => 'Conversation deleted']);
    }
}
