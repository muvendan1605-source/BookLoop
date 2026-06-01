import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Logo from "../components/Logo";
import { Field } from "./Login";
import { COUNTRIES, CITIES } from "../lib/countries";

export default function Signup() {
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  // Basic Details Form State
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    location: ""
  });

  // Split Phone State
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]); // Default: India
  const [phoneDigits, setPhoneDigits] = useState("");

  // City Autocomplete Dropdown State
  const [cityInput, setCityInput] = useState("");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [activeCityIndex, setActiveCityIndex] = useState(-1);

  // Flow & OTP state
  const [step, setStep] = useState(1); // 1 = Details, 2 = OTP
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(60);
  const [smsFailed, setSmsFailed] = useState(false);

  // Refs for the 4 OTP input boxes
  const ref1 = useRef(null);
  const ref2 = useRef(null);
  const ref3 = useRef(null);
  const ref4 = useRef(null);
  const inputRefs = [ref1, ref2, ref3, ref4];
  const cityRef = useRef(null);

  // Resend OTP countdown timer
  useEffect(() => {
    let interval = null;
    if (step === 2 && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

  // Click outside listener to close City suggestions list
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target)) {
        setShowCitySuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const set = (k) => (v) => setForm((f) => ({
    ...f,
    [k]: v
  }));

  // Handle City input changes and filter list
  const handleCityChange = (val) => {
    setCityInput(val);
    setForm((f) => ({ ...f, location: val }));
    
    if (val.trim().length >= 1) {
      const filtered = CITIES.filter((city) =>
        city.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 5);
      setCitySuggestions(filtered);
      setShowCitySuggestions(true);
      setActiveCityIndex(-1);
    } else {
      setCitySuggestions([]);
      setShowCitySuggestions(false);
    }
  };

  // Keyboard Navigation inside City dropdown suggestions
  const handleCityKeyDown = (e) => {
    if (!showCitySuggestions || citySuggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveCityIndex((prev) => (prev + 1) % citySuggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveCityIndex((prev) => (prev - 1 + citySuggestions.length) % citySuggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeCityIndex >= 0 && activeCityIndex < citySuggestions.length) {
        selectCity(citySuggestions[activeCityIndex]);
      }
    } else if (e.key === "Escape") {
      setShowCitySuggestions(false);
    }
  };

  const selectCity = (city) => {
    setCityInput(city);
    setForm((f) => ({ ...f, location: city }));
    setShowCitySuggestions(false);
    setActiveCityIndex(-1);
  };

  // Step 1 Submit: Validate & Trigger OTP
  const sendVerificationCode = (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    if (!cityInput) return setError("Please select or enter a city.");
    if (!phoneDigits) return setError("Phone number is required.");
    if (phoneDigits.length < 6) return setError("Please enter a valid phone number.");

    setLoading(true);
    try {
      const code = Math.floor(1000 + Math.random() * 9000).toString().padStart(4, "0");
      setGeneratedOtp(code);
      console.debug("Signup OTP generated:", code);
      setResendTimer(60);
      setOtp(["", "", "", ""]);
      setSmsFailed(false);

      const cleanNumber = phoneDigits.replace(/\D/g, "");
      const smsUrl = "http://localhost:8000/api/sms/send/";

      fetch(smsUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          code,
          email: form.email,
          numbers: cleanNumber,
        }),
      })
      .then((res) => res.json().then((data) => ({ status: res.status, data })))
      .then(({ status, data }) => {
        console.log("Backend OTP Response:", data);
        if (status === 200 && data.return) {
          notify(`✉️ Real verification code sent to your email!`, "success");
        } else {
          setSmsFailed(true);
          notify(`⚠️ Email OTP failed: ${data.message || data.detail || "Unknown error"}. Using development fallback code.`, "warning");
        }
      })
      .catch((err) => {
        console.error("Backend OTP send failed:", err);
        setSmsFailed(true);
        notify("OTP backend unreachable. Using development fallback code.", "info");
        console.debug("Signup OTP generated during send failure:", code);
      });

      // Switch to Step 2 input view
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 2 Submit: Verify OTP & Create Account
  const verifyAndRegister = async (e) => {
    e.preventDefault();
    setError("");
    const enteredOtp = otp.join("").replace(/\D/g, "");

    if (enteredOtp.length < 4) {
      return setError("Please enter the complete 4-digit code.");
    }

    if (!generatedOtp) {
      return setError("Verification code not found. Please request a new code.");
    }

    if (enteredOtp !== generatedOtp) {
      return setError("Invalid verification code. Please try again.");
    }

    setLoading(true);
    try {
      const fullPhone = `${selectedCountry.dialCode} ${phoneDigits}`;
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        location: form.location,
        phone: fullPhone
      });
      notify("Account created — welcome to BookLoop!", "success");
      navigate("/dashboard", {
        replace: true
      });
    } catch (err) {
      setError(err.message);
      // Go back to form step if registration itself fails
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  // Handle key typing in individual OTP input box
  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return; // Allow only digits
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input box if typed
    if (value && index < 3) {
      inputRefs[index + 1].current.focus();
    }
  };

  // Handle backspace key to shift focus backwards
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  // Resend OTP Action
  const handleResend = () => {
    const code = Math.floor(1000 + Math.random() * 9000).toString().padStart(4, "0");
    setGeneratedOtp(code);
    console.debug("Signup OTP generated on resend:", code);
    setOtp(["", "", "", ""]);
    setResendTimer(60);
    setError("");
    setSmsFailed(false);

    const cleanNumber = phoneDigits.replace(/\D/g, "");
    const smsUrl = "http://localhost:8000/api/sms/send/";

    fetch(smsUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        code,
        email: form.email,
        numbers: cleanNumber,
      }),
    })
    .then((res) => res.json().then((data) => ({ status: res.status, data })))
    .then(({ status, data }) => {
      if (status === 200 && data.return) {
        notify(`✉️ Verification code resent to your email!`, "success");
      } else {
        setSmsFailed(true);
        notify(`⚠️ Email OTP failed: ${data.message || data.detail || "Unknown error"}. Using development fallback code.`, "warning");
      }
    })
    .catch((err) => {
      console.error("Backend OTP resend failed:", err);
      setSmsFailed(true);
      notify("OTP backend unreachable. Using development fallback code.", "info");
      console.debug("Signup OTP generated during resend failure:", code);
    });
    
    // Auto-focus the first box after brief delay
    setTimeout(() => {
      if (inputRefs[0].current) {
        inputRefs[0].current.focus();
      }
    }, 100);
  };

  const fullPhone = `${selectedCountry.dialCode} ${phoneDigits}`;

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Visual sidebar (Hidden on mobile) */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-ink-900 to-brand-900 lg:block">
        <div className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-20 -right-10 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo light />
          <div>
            <p className="text-5xl">🌱</p>
            <h2 className="mt-6 max-w-sm font-display text-3xl font-extrabold leading-tight text-white">
              Start your reading journey — and earn from your self.
            </h2>
            <ul className="mt-6 space-y-3 text-brand-100">
              {["List books in under a minute", "Reach buyers in 50+ cities", "Track sales from your dashboard", "100% free to join"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-emerald-400">✓</span> {t}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-brand-100/70">Sustainable reading for everyone.</p>
        </div>
      </div>

      {/* Main Form Center */}
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-float-up">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <h1 className="font-display text-3xl font-extrabold text-ink-900">
            {step === 1 ? "Create your account" : "Verify Phone Number"}
          </h1>
          <p className="mt-2 text-ink-700">
            {step === 1 ? "Join thousands of readers buying and selling books." : "Confirm your identity to list and purchase books."}
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Step 1: Account Details Form */}
          {step === 1 ? (
            <form onSubmit={sendVerificationCode} className="mt-6 space-y-4">
              <Field
                label="Full name"
                value={form.name}
                onChange={set("name")}
                placeholder="Jane Reader"
              />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
              />
              
              <div className="grid grid-cols-2 gap-4">
                {/* Custom City Autocomplete Suggestions Input */}
                <div ref={cityRef} className="relative block">
                  <span className="mb-1.5 block text-sm font-bold text-ink-900">City</span>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => handleCityChange(e.target.value)}
                    onKeyDown={handleCityKeyDown}
                    onFocus={() => {
                      if (cityInput.trim().length >= 1) setShowCitySuggestions(true);
                    }}
                    placeholder="Search e.g. Chennai"
                    required
                    className="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                  />
                  {/* Autocomplete Dropdown List */}
                  {showCitySuggestions && citySuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 mt-1 z-50 rounded-xl border border-ink-150 bg-white/95 backdrop-blur-md shadow-xl max-h-56 overflow-y-auto overflow-hidden transition-all duration-200">
                      {citySuggestions.map((city, index) => (
                        <div
                          key={city}
                          onClick={() => selectCity(city)}
                          onMouseEnter={() => setActiveCityIndex(index)}
                          className={`px-4 py-2.5 text-xs font-semibold text-ink-800 transition cursor-pointer border-b border-ink-50 last:border-0 ${
                            index === activeCityIndex
                              ? "bg-brand-500 text-white"
                              : "hover:bg-brand-50"
                          }`}
                        >
                          📍 {city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Custom Country Flag Phone Input */}
                <div className="block">
                  <span className="mb-1.5 block text-sm font-bold text-ink-900">Phone</span>
                  <div className="flex gap-2">
                    <select
                      value={selectedCountry.code}
                      onChange={(e) => {
                        const found = COUNTRIES.find((c) => c.code === e.target.value);
                        if (found) setSelectedCountry(found);
                      }}
                      className="bg-white rounded-xl border border-ink-200 px-2 py-3 text-sm outline-none transition focus:border-brand-500 font-semibold cursor-pointer max-w-[90px]"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.flag} {c.dialCode}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, ""))} // Numbers only
                      placeholder="98765 43210"
                      required
                      className="flex-1 w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={set("password")}
                  placeholder="••••••••"
                />
                <Field
                  label="Confirm"
                  type="password"
                  value={form.confirm}
                  onChange={set("confirm")}
                  placeholder="••••••••"
                />
              </div>
              <button
                disabled={loading}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Preparing OTP…" : "Send Verification Code"}
              </button>
            </form>
          ) : (
            /* Step 2: OTP Entry Form */
            <form onSubmit={verifyAndRegister} className="mt-6 space-y-6">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-3xl mb-4">
                  🔑
                </div>
                <h2 className="font-display text-lg font-bold text-ink-900">Enter 4-Digit Code</h2>
                <p className="mt-1.5 text-sm text-ink-600 max-w-xs">
                  A verification code has been sent to your email <strong className="text-ink-900">{form.email}</strong>. Check your spam folder if it doesn't arrive.
                </p>
                {smsFailed && (
                  <div className="mt-4 w-full rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-800 shadow-sm animate-float-up">
                    <p className="font-bold flex items-center gap-1.5 text-amber-900 text-sm">
                      ⚠️ OTP Delivery Fallback
                    </p>
                    <p className="mt-1 text-amber-700 leading-relaxed font-sans">
                      The mail server/SMS gateway returned a restriction. Use the development verification code below:
                    </p>
                    <div className="mt-3 flex items-center justify-between rounded-lg bg-amber-100/70 border border-amber-200/50 px-3.5 py-2 font-mono text-sm font-bold text-amber-955">
                      <span>Development OTP:</span>
                      <span className="tracking-widest text-base select-all bg-white px-2 py-0.5 rounded shadow-sm border border-amber-200">{generatedOtp}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Split Input Boxes */}
              <div className="flex justify-center gap-4 py-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={inputRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="h-14 w-14 rounded-xl border border-ink-200 bg-white text-center text-xl font-bold text-ink-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
                    required
                  />
                ))}
              </div>

              <button
                disabled={loading}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Verifying..." : "Verify & Create Account"}
              </button>

              <div className="text-center text-sm">
                {resendTimer > 0 ? (
                  <span className="text-ink-600">
                    Resend code in <strong className="text-ink-800">{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="font-bold text-brand-600 hover:underline cursor-pointer"
                  >
                    🔄 Resend verification code
                  </button>
                )}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-ink-600 hover:text-brand-600 hover:underline cursor-pointer"
                >
                  ← Edit details or phone number
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-ink-700">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-brand-600 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
