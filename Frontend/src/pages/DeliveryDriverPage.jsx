import React, { useState, useEffect } from "react";
import {
  CarOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ArrowLeftOutlined,
  ShopOutlined,
  UserOutlined,
  LockOutlined,
  LogoutOutlined,
  RocketOutlined,
  CompassOutlined,
  UnorderedListOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  StarFilled,
  ReloadOutlined,
} from "@ant-design/icons";
import { message } from "antd";
import {
  fetchOrders,
  updateDeliveryLocation,
  updateOrderStatus,
  loginUser,
} from "../services/api";

const DeliveryDriverPage = ({ onNavigateHome }) => {
  const [currentDriver, setCurrentDriver] = useState(() => {
    try {
      const saved = localStorage.getItem("alexandre_luxe_driver");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [emailInput, setEmailInput] = useState("driver@alexandreluxe.com");
  const [passwordInput, setPasswordInput] = useState("driver123");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Mobile App Tabs: 'route' | 'orders' | 'profile'
  const [appTab, setAppTab] = useState("route");
  const [orderFilter, setOrderFilter] = useState("active"); // 'active' | 'delivered' | 'all'
  const [isOnline, setIsOnline] = useState(true);

  // Orders & Live GPS State
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDriving, setIsDriving] = useState(false);
  const [driverLat, setDriverLat] = useState(11.5584);
  const [driverLng, setDriverLng] = useState(104.9242);
  const [routeProgress, setRouteProgress] = useState(28); // 0 to 100% along route
  const [estimatedMins, setEstimatedMins] = useState(18);
  const [deliveryStatus, setDeliveryStatus] = useState("out_for_delivery");
  const [isUpdating, setIsUpdating] = useState(false);

  const loadDriverOrders = async () => {
    try {
      const orderList = await fetchOrders();
      if (Array.isArray(orderList) && orderList.length > 0) {
        setOrders(orderList);
        setSelectedOrder((prev) => {
          const match = prev && orderList.find((o) => o.id === prev.id);
          return match || orderList[0];
        });
        const first = orderList[0];
        setDeliveryStatus(first.delivery_status || first.status || "out_for_delivery");
      }
    } catch (err) {
      console.warn("Failed to fetch driver orders:", err);
    }
  };

  useEffect(() => {
    if (currentDriver) {
      loadDriverOrders();
    }
  }, [currentDriver]);

  // Live GPS movement simulation
  useEffect(() => {
    let interval = null;
    if (isDriving && selectedOrder && currentDriver && isOnline) {
      interval = setInterval(() => {
        setDriverLat((prevLat) => prevLat + 0.0008);
        setDriverLng((prevLng) => prevLng + 0.0006);
        setEstimatedMins((prevMins) => Math.max(1, prevMins - 1));
        setRouteProgress((prev) => (prev >= 94 ? 94 : prev + 7));

        updateDeliveryLocation(selectedOrder.id, {
          driver_lat: driverLat + 0.0008,
          driver_lng: driverLng + 0.0006,
          estimated_minutes: Math.max(1, estimatedMins - 1),
          delivery_status: deliveryStatus,
        }).catch((e) => console.warn(e));
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [
    isDriving,
    selectedOrder,
    driverLat,
    driverLng,
    estimatedMins,
    deliveryStatus,
    currentDriver,
    isOnline,
  ]);

  const handleDriverLogin = async (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    const cleanEmail = emailInput.trim().toLowerCase();

    try {
      const res = await loginUser({
        email: cleanEmail,
        password: passwordInput,
      });
      const dbUser = res?.data || res;
      if (dbUser && dbUser.id) {
        if (dbUser.role && dbUser.role !== "driver" && dbUser.role !== "admin") {
          message.error("This account does not have Delivery Driver access.");
          setIsLoggingIn(false);
          return;
        }
        const driverProfile = {
          id: dbUser.id,
          name: dbUser.name || "Courier Driver",
          email: dbUser.email || cleanEmail,
          phone: dbUser.phone || "+855 12 888 999",
          vehicle_tag: dbUser.vehicle_tag || "PP-9921",
          vehicle_model: "Maison Legacy Courier Fleet",
          avatar_initial: String(dbUser.name || "D").trim().charAt(0).toUpperCase(),
        };
        setCurrentDriver(driverProfile);
        localStorage.setItem("alexandre_luxe_driver", JSON.stringify(driverProfile));
        message.success(`Welcome back, ${driverProfile.name}!`);
        setIsLoggingIn(false);
        return;
      }
    } catch (err) {
      // Allow built-in demo accounts if backend is offline or unseeded
      const isDemo =
        (cleanEmail === "driver@alexandreluxe.com" || cleanEmail === "vibol@alexandreluxe.com") &&
        passwordInput === "driver123";
      if (!isDemo) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Invalid driver email or password.";
        message.error(msg);
        setIsLoggingIn(false);
        return;
      }
    }

    const demoProfile = cleanEmail.includes("vibol")
      ? {
          name: "Vibol Logistics Express",
          email: cleanEmail,
          phone: "+855 12 777 666",
          vehicle_tag: "PP-7712",
          vehicle_model: "Honda ADV 160 • Black",
          avatar_initial: "V",
        }
      : {
          name: "Sokha Express Courier",
          email: cleanEmail,
          phone: "+855 12 888 999",
          vehicle_tag: "PP-9921",
          vehicle_model: "Lexus NX 350 • Obsidian",
          avatar_initial: "S",
        };

    setCurrentDriver(demoProfile);
    try {
      localStorage.setItem("alexandre_luxe_driver", JSON.stringify(demoProfile));
    } catch (err) {
      console.error(err);
    }
    setIsLoggingIn(false);
    message.success(`Welcome back, ${demoProfile.name}!`);
  };

  const handleDriverLogout = () => {
    setCurrentDriver(null);
    setIsDriving(false);
    try {
      localStorage.removeItem("alexandre_luxe_driver");
    } catch (e) {
      console.error(e);
    }
    message.info("Signed out of Courier App");
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedOrder || !currentDriver) return;
    setIsUpdating(true);
    try {
      const resData = await updateOrderStatus(selectedOrder.id, newStatus, {
        courier_name: currentDriver.name,
        courier_phone: currentDriver.phone,
        estimated_minutes: newStatus === "delivered" ? 0 : estimatedMins,
      });

      setDeliveryStatus(newStatus);
      setSelectedOrder((prev) =>
        prev ? { ...prev, delivery_status: newStatus, status: newStatus } : prev,
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? { ...o, delivery_status: newStatus, status: newStatus }
            : o,
        ),
      );

      if (newStatus === "delivered") {
        setIsDriving(false);
        setRouteProgress(100);
        setEstimatedMins(0);
        message.success("Delivery completed & confirmed!");
      } else if (newStatus === "out_for_delivery") {
        setRouteProgress((p) => Math.max(p, 35));
        message.success("Status: Out for Delivery");
      } else if (resData) {
        message.success(`Status updated to ${newStatus.toUpperCase()}`);
      }
    } catch {
      setDeliveryStatus(newStatus);
      message.success(`Status updated to ${newStatus.toUpperCase()}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const isCod = (ord) => {
    const m = String(ord?.payment_method || "").toLowerCase();
    return m.includes("cod") || m.includes("cash");
  };

  const isDone = (ord) => {
    const s = String(ord?.delivery_status || ord?.status || "").toLowerCase();
    return s === "delivered" || s === "completed";
  };

  // =========================================================
  // VIEW 1: MOBILE COURIER SIGN IN SCREEN
  // =========================================================
  if (!currentDriver) {
    return (
      <div className="min-h-screen bg-neutral-900 flex items-center justify-center sm:py-6">
        <div className="w-full max-w-[420px] min-h-screen sm:min-h-[820px] bg-neutral-950 text-white font-sans flex flex-col justify-between sm:rounded-[38px] shadow-[0_30px_80px_rgba(0,0,0,0.75)] sm:border-[6px] border-neutral-800 p-5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/12 via-transparent to-transparent pointer-events-none" />

          {/* Simulated Phone Top Bar + Back */}
          <div className="z-10 space-y-3">
            <div className="hidden sm:flex items-center justify-between text-[11px] font-mono text-neutral-400 px-1">
              <span className="font-bold text-white">9:41</span>
              <div className="w-20 h-4 bg-black rounded-full border border-neutral-800" />
              <span>5G • 100%</span>
            </div>

            <div className="flex items-center justify-between pt-1">
              {onNavigateHome && (
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="text-xs font-bold text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer bg-neutral-900 px-3 py-1.5 rounded-full border border-neutral-800"
                >
                  <ArrowLeftOutlined className="text-xs" /> Store
                </button>
              )}
              <span className="text-[10px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-full font-bold">
                COURIER APP
              </span>
            </div>
          </div>

          {/* Center Login Card */}
          <div className="z-10 py-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-black flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(245,158,11,0.35)] text-2xl">
                <CarOutlined />
              </div>
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-[0.25em] block pt-1">
                LEGACY DISPATCH
              </span>
              <h1 className="text-2xl font-black font-serif uppercase tracking-tight text-white m-0">
                DRIVER LOGIN
              </h1>
              <p className="text-xs text-neutral-400 font-light max-w-xs mx-auto m-0">
                Sign in to manage live routes, deliveries, and COD collection.
              </p>
            </div>

            <form
              onSubmit={handleDriverLogin}
              className="space-y-3.5 bg-neutral-900/90 p-5 rounded-2xl border border-neutral-800 shadow-xl"
            >
              <div>
                <label className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider block mb-1">
                  Driver Email
                </label>
                <div className="relative flex items-center">
                  <UserOutlined className="absolute left-3 text-neutral-500 text-xs" />
                  <input
                    type="text"
                    inputMode="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-black border border-neutral-700 rounded-xl text-xs text-white focus:border-amber-400 focus:outline-none font-mono h-11"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider block mb-1">
                  Password
                </label>
                <div className="relative flex items-center">
                  <LockOutlined className="absolute left-3 text-neutral-500 text-xs" />
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-black border border-neutral-700 rounded-xl text-xs text-white focus:border-amber-400 focus:outline-none font-mono h-11"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RocketOutlined className="text-sm" />
                <span>{isLoggingIn ? "SIGNING IN..." : "GO ONLINE"}</span>
              </button>
            </form>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmailInput("driver@alexandreluxe.com");
                  setPasswordInput("driver123");
                }}
                className="bg-neutral-900 hover:bg-neutral-800 p-2.5 rounded-xl border border-neutral-800 text-left cursor-pointer"
              >
                <div className="text-xs font-bold text-amber-400 truncate">
                  Sokha Express
                </div>
                <div className="text-[9px] font-mono text-neutral-400 truncate">
                  driver@alexandreluxe.com
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailInput("vibol@alexandreluxe.com");
                  setPasswordInput("driver123");
                }}
                className="bg-neutral-900 hover:bg-neutral-800 p-2.5 rounded-xl border border-neutral-800 text-left cursor-pointer"
              >
                <div className="text-xs font-bold text-amber-400 truncate">
                  Vibol Logistics
                </div>
                <div className="text-[9px] font-mono text-neutral-400 truncate">
                  vibol@alexandreluxe.com
                </div>
              </button>
            </div>
          </div>

          <div className="z-10 flex flex-col items-center gap-2 pb-1">
            <span className="text-[10px] font-mono text-neutral-600">
              Maison Legacy Courier App v3.0
            </span>
            <div className="w-28 h-1 rounded-full bg-neutral-800 hidden sm:block" />
          </div>
        </div>
      </div>
    );
  }

  const deliveredOrders = orders.filter(isDone);
  const activeOrders = orders.filter((o) => !isDone(o));
  const filteredOrders =
    orderFilter === "active"
      ? activeOrders
      : orderFilter === "delivered"
        ? deliveredOrders
        : orders;

  const codCollectedTotal = deliveredOrders
    .filter(isCod)
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  // =========================================================
  // VIEW 2: MOBILE COURIER APP SHELL (ROUTE / ORDERS / PROFILE)
  // =========================================================
  return (
    <div className="min-h-screen bg-neutral-900 flex items-center justify-center sm:py-6">
      <div className="w-full max-w-[420px] min-h-screen sm:h-[820px] bg-neutral-950 text-white font-sans flex flex-col sm:rounded-[38px] shadow-[0_30px_80px_rgba(0,0,0,0.75)] sm:border-[6px] border-neutral-800 overflow-hidden">
        {/* Top Phone Status Bar & App Header */}
        <div className="bg-black px-4 pt-3 pb-3 border-b border-neutral-800/90 shrink-0 space-y-2.5">
          <div className="hidden sm:flex items-center justify-between text-[11px] font-mono text-neutral-400 px-1">
            <span className="font-bold text-white">9:41</span>
            <div className="w-20 h-4 bg-neutral-900 rounded-full border border-neutral-800" />
            <span>5G • 100%</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {onNavigateHome && (
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white flex items-center justify-center border border-neutral-800 cursor-pointer shrink-0"
                  title="Back to Store"
                >
                  <ArrowLeftOutlined className="text-xs" />
                </button>
              )}
              <div className="min-w-0">
                <div className="text-xs font-serif font-extrabold uppercase tracking-wider text-white truncate">
                  {currentDriver.name}
                </div>
                <div className="text-[10px] font-mono text-neutral-400">
                  {currentDriver.vehicle_tag} • {activeOrders.length} active
                </div>
              </div>
            </div>

            {/* Online / Offline Duty Pill */}
            <button
              type="button"
              onClick={() => {
                setIsOnline((prev) => !prev);
                if (isOnline) setIsDriving(false);
              }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border transition-all cursor-pointer shrink-0 ${
                isOnline
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40"
                  : "bg-neutral-900 text-neutral-400 border-neutral-700"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? "bg-emerald-400 animate-pulse" : "bg-neutral-500"
                }`}
              />
              <span>{isOnline ? "ONLINE" : "OFFLINE"}</span>
            </button>
          </div>
        </div>

        {/* Scrollable App Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* TAB 1: LIVE ROUTE & ACTIVE DELIVERY */}
          {appTab === "route" && (
            <>
              {!selectedOrder ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 text-neutral-500 space-y-2">
                  <CarOutlined className="text-3xl" />
                  <p className="text-xs font-mono m-0">No active orders assigned yet.</p>
                </div>
              ) : (
                <>
                  {/* Interactive Live Route Map Card */}
                  <div className="relative rounded-2xl bg-[#0d131a] border border-neutral-800 overflow-hidden p-4 space-y-3 shadow-lg">
                    {/* Subtle Map Grid Pattern */}
                    <div
                      className="absolute inset-0 opacity-20 pointer-events-none"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                      }}
                    />

                    {/* Top Map Pills */}
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full bg-black/75 border border-neutral-700 text-[10px] font-mono font-bold text-amber-300 flex items-center gap-1.5">
                        <ClockCircleOutlined />
                        <span>
                          {isDone(selectedOrder)
                            ? "ARRIVED"
                            : `ETA ${estimatedMins} MIN`}
                        </span>
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-black/75 border border-neutral-700 text-[10px] font-mono text-neutral-300">
                        {driverLat.toFixed(4)}, {driverLng.toFixed(4)}
                      </span>
                    </div>

                    {/* Visual Route Path */}
                    <div className="relative z-10 py-4 px-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-2">
                        <span className="flex items-center gap-1 text-amber-400 font-bold">
                          <ShopOutlined /> ATELIER
                        </span>
                        <span className="flex items-center gap-1 text-emerald-400 font-bold">
                          <EnvironmentOutlined /> CLIENT
                        </span>
                      </div>

                      <div className="relative h-2 bg-neutral-800 rounded-full overflow-visible">
                        <div
                          style={{ width: `${isDone(selectedOrder) ? 100 : routeProgress}%` }}
                          className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full transition-all duration-500"
                        />
                        {/* Moving Courier Pin */}
                        <div
                          style={{
                            left: `calc(${isDone(selectedOrder) ? 100 : routeProgress}% - 14px)`,
                          }}
                          className="absolute -top-2.5 w-7 h-7 rounded-full bg-amber-400 text-black border-2 border-neutral-950 flex items-center justify-center shadow-lg transition-all duration-500"
                        >
                          <CarOutlined className="text-xs" />
                        </div>
                      </div>
                    </div>

                    {/* Start / Pause Navigation Button */}
                    {!isDone(selectedOrder) && (
                      <button
                        type="button"
                        disabled={!isOnline}
                        onClick={() => setIsDriving((prev) => !prev)}
                        className={`relative z-10 w-full py-2.5 rounded-xl font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40 ${
                          isDriving
                            ? "bg-amber-400 text-black"
                            : "bg-white text-black hover:bg-neutral-200"
                        }`}
                      >
                        {isDriving ? (
                          <>
                            <PauseCircleOutlined className="text-sm" />
                            <span>LIVE GPS ACTIVE • PAUSE</span>
                          </>
                        ) : (
                          <>
                            <PlayCircleOutlined className="text-sm" />
                            <span>START LIVE NAVIGATION</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* COD Cash Collection Banner if Unpaid Cash on Delivery */}
                  {isCod(selectedOrder) && !isDone(selectedOrder) && (
                    <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-400 text-black flex items-center justify-center shrink-0">
                          <DollarOutlined className="text-base" />
                        </div>
                        <div>
                          <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300">
                            COLLECT CASH ON DELIVERY
                          </div>
                          <div className="text-xs text-neutral-300">
                            Collect cash before marking delivered
                          </div>
                        </div>
                      </div>
                      <div className="text-lg font-mono font-black text-amber-300 shrink-0">
                        ${Number(selectedOrder.total_amount || 0).toFixed(2)}
                      </div>
                    </div>
                  )}

                  {/* Active Order Details Sheet */}
                  <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4 space-y-3.5">
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                      <div>
                        <span className="text-[10px] font-mono text-neutral-400 uppercase block">
                          ORDER #{selectedOrder.order_number || selectedOrder.id}
                        </span>
                        <h3 className="text-base font-extrabold text-white m-0">
                          {selectedOrder.customer_name || "VIP Client"}
                        </h3>
                      </div>
                      <a
                        href={`tel:${selectedOrder.phone || ""}`}
                        className="h-9 px-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-black text-xs flex items-center gap-1.5 transition-all"
                      >
                        <PhoneOutlined /> CALL
                      </a>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-2.5">
                        <ShopOutlined className="text-amber-400 mt-0.5 shrink-0" />
                        <div>
                          <span className="text-[10px] font-mono text-neutral-500 block uppercase">
                            PICKUP
                          </span>
                          <span className="text-neutral-200">
                            Maison Legacy, Vattanac Capital Tower
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <EnvironmentOutlined className="text-rose-400 mt-0.5 shrink-0" />
                        <div>
                          <span className="text-[10px] font-mono text-neutral-500 block uppercase">
                            DROP-OFF
                          </span>
                          <span className="text-neutral-200">
                            {selectedOrder.shipping_address || "Phnom Penh, Cambodia"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Step-by-Step Action Buttons */}
                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      <button
                        type="button"
                        disabled={isUpdating || !isOnline}
                        onClick={() => handleUpdateStatus("out_for_delivery")}
                        className={`py-3 px-3 rounded-xl font-mono font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-all cursor-pointer disabled:opacity-40 ${
                          deliveryStatus === "out_for_delivery" ||
                          deliveryStatus === "delivering"
                            ? "bg-amber-400 text-black border-amber-300"
                            : "bg-black text-neutral-300 border-neutral-700 hover:border-neutral-500"
                        }`}
                      >
                        <CarOutlined />
                        <span>On The Way</span>
                      </button>

                      <button
                        type="button"
                        disabled={isUpdating || !isOnline}
                        onClick={() => handleUpdateStatus("delivered")}
                        className={`py-3 px-3 rounded-xl font-mono font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-all cursor-pointer disabled:opacity-40 ${
                          isDone(selectedOrder)
                            ? "bg-emerald-500 text-black border-emerald-400"
                            : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500"
                        }`}
                      >
                        <CheckCircleOutlined />
                        <span>
                          {isCod(selectedOrder) && !isDone(selectedOrder)
                            ? "Collect & Deliver"
                            : "Mark Delivered"}
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* TAB 2: ORDER QUEUE LIST */}
          {appTab === "orders" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="inline-flex p-1 bg-neutral-900 rounded-xl border border-neutral-800 gap-1">
                  {[
                    { id: "active", label: `Active (${activeOrders.length})` },
                    { id: "delivered", label: `Done (${deliveredOrders.length})` },
                    { id: "all", label: "All" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setOrderFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-mono font-bold uppercase cursor-pointer transition-colors ${
                        orderFilter === f.id
                          ? "bg-white text-black"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={loadDriverOrders}
                  className="w-8 h-8 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center cursor-pointer"
                  title="Refresh Orders"
                >
                  <ReloadOutlined className="text-xs" />
                </button>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center text-xs font-mono text-neutral-500">
                  No orders in this queue.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredOrders.map((ord) => {
                    const selected = selectedOrder?.id === ord.id;
                    const done = isDone(ord);
                    const cod = isCod(ord);
                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => {
                          setSelectedOrder(ord);
                          setDeliveryStatus(
                            ord.delivery_status || ord.status || "out_for_delivery",
                          );
                          setAppTab("route");
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                          selected
                            ? "bg-neutral-900 border-amber-400/60"
                            : "bg-neutral-900/60 border-neutral-800 hover:border-neutral-700"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold text-amber-400">
                            #{ord.order_number || ord.id}
                          </span>
                          <span
                            className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase ${
                              done
                                ? "bg-emerald-500/20 text-emerald-300"
                                : cod
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-sky-500/20 text-sky-300"
                            }`}
                          >
                            {done ? "DELIVERED" : cod ? "COD DUE" : "PAID"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white truncate">
                            {ord.customer_name || "Client"}
                          </span>
                          <span className="text-sm font-mono font-black text-white">
                            ${Number(ord.total_amount || 0).toFixed(2)}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400 truncate">
                          {ord.shipping_address || "Phnom Penh"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DRIVER PROFILE & EARNINGS */}
          {appTab === "profile" && (
            <div className="space-y-4">
              <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-400 text-black font-serif font-black text-2xl flex items-center justify-center shrink-0">
                  {currentDriver.avatar_initial || "D"}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-white m-0 truncate">
                    {currentDriver.name}
                  </h3>
                  <p className="text-xs font-mono text-neutral-400 m-0 mt-0.5 truncate">
                    {currentDriver.vehicle_model || "Courier Fleet"} • {currentDriver.vehicle_tag}
                  </p>
                  <div className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400 mt-1">
                    <StarFilled /> <span>4.98 Courier Rating</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block">
                    Completed
                  </span>
                  <span className="text-2xl font-mono font-black text-white mt-1 block">
                    {deliveredOrders.length}
                  </span>
                </div>
                <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-4">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase block">
                    COD Collected
                  </span>
                  <span className="text-2xl font-mono font-black text-emerald-400 mt-1 block">
                    ${codCollectedTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDriverLogout}
                className="w-full py-3 rounded-xl bg-neutral-900 hover:bg-red-600/90 text-red-400 hover:text-white border border-neutral-800 font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogoutOutlined />
                <span>Sign Out Courier</span>
              </button>
            </div>
          )}
        </div>

        {/* Native-Style Mobile Bottom Navigation Bar */}
        <div className="bg-black border-t border-neutral-800 px-6 pt-2.5 pb-3 shrink-0">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "route", label: "Route", icon: <CompassOutlined className="text-lg" /> },
              { id: "orders", label: `Orders (${activeOrders.length})`, icon: <UnorderedListOutlined className="text-lg" /> },
              { id: "profile", label: "Profile", icon: <UserOutlined className="text-lg" /> },
            ].map((tab) => {
              const active = appTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAppTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition-colors cursor-pointer ${
                    active ? "text-amber-400" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  {tab.icon}
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-28 h-1 rounded-full bg-neutral-800 mx-auto mt-2.5 hidden sm:block" />
        </div>
      </div>
    </div>
  );
};

export default DeliveryDriverPage;
