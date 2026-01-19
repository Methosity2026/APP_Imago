"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGlow } from "@/components/ui/input-glow"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Lock, Mail, Eye, EyeOff, Sun, Moon } from "lucide-react"
import { useState } from "react"
import { Link } from "@inertiajs/react"
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import { setCookie } from "@/helpers"
import { router } from "@inertiajs/react";

// Translations
const translations = {
  en: {
    subtitle: "Sign in to continue to your account",
    emailLabel: "Email Address",
    emailPlaceholder: "your@email.com",
    passwordLabel: "Password",
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
    signIn: "Sign In",
    authenticating: "Authenticating...",
    noAccount: "Don't have an account?",
    signUp: "Sign up here",
    loginSuccess: "Login succeeded!",
    loginError: "Login credentials invalid, please try again",
  },
  fr: {
    subtitle: "Connectez-vous pour accéder à votre compte",
    emailLabel: "Adresse e-mail",
    emailPlaceholder: "votre@email.com",
    passwordLabel: "Mot de passe",
    rememberMe: "Se souvenir de moi",
    forgotPassword: "Mot de passe oublié?",
    signIn: "Se connecter",
    authenticating: "Authentification...",
    noAccount: "Vous n'avez pas de compte?",
    signUp: "Inscrivez-vous ici",
    loginSuccess: "Connexion réussie!",
    loginError: "Identifiants invalides, veuillez réessayer",
  },
}

type Language = "en" | "fr"

export function CardLogin() {
  const [showPassword, setShowPassword] = useState(false)
  const [language, setLanguage] = useState<Language>("en")
  const [isDarkMode, setIsDarkMode] = useState(false)

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const t = translations[language]

  const validateLogin = (e : any) => {
    e.preventDefault();

    setLoading(true);
    let data = JSON.stringify({
        email: email,
        password: password,
    });

    let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/login',
        headers:{
            'Content-Type': 'application/json'
        },
        data: data,
    };

    axios
        .request(config)
        .then((response) => {
            if ((response.data.MBR_Status == 1 || response.data.MBR_Status == 2) && response.data.MBR_TOKEN && response.data.MBR_TOKEN.length > 1) {
                setCookie('atoken', response.data.MBR_TOKEN, 365);
                setCookie('aid', response.data.MBR_ID, 365);
                toast.success(t.loginSuccess);
                router.visit('/matches');
            }else{
                toast.error(t.loginError);
            }
        })
        .catch((error) => {
            console.log(error);
        })
        .finally(()=>{
            setLoading(false);
        });
  }

  return (
        <>
        <div className={`flex items-center justify-center min-h-screen p-4 sm:p-6 transition-colors duration-300 ${
          isDarkMode ? 'bg-gray-900' : 'bg-page-soft'
        }`}>
            <div className={`w-full max-w-md p-6 sm:p-8 space-y-5 sm:space-y-6 rounded-2xl sm:rounded-lg shadow-md ring-1 relative transition-colors duration-300 ${
              isDarkMode
                ? 'bg-gray-800 ring-gray-700'
                : 'bg-white ring-black/5'
            }`}>
                {/* Header Controls: Dark Mode Toggle + Language Toggle */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-2">
                  {/* Dark Mode Toggle */}
                  <button
                    type="button"
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className={`p-2 rounded-full transition-all duration-300 ${
                      isDarkMode
                        ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    aria-label="Toggle dark mode"
                  >
                    {isDarkMode ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </button>

                  {/* Language Toggle */}
                  <div className={`flex items-center gap-1 text-xs sm:text-sm font-semibold rounded-full p-1 ${
                    isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
                  }`}>
                    <button
                      type="button"
                      onClick={() => setLanguage("en")}
                      className={`px-2 sm:px-3 py-1 rounded-full transition-all ${
                        language === "en"
                          ? isDarkMode
                            ? "bg-gray-600 text-white shadow-sm"
                            : "bg-white text-gray-900 shadow-sm"
                          : isDarkMode
                            ? "text-gray-400 hover:text-gray-200"
                            : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage("fr")}
                      className={`px-2 sm:px-3 py-1 rounded-full transition-all ${
                        language === "fr"
                          ? isDarkMode
                            ? "bg-gray-600 text-white shadow-sm"
                            : "bg-white text-gray-900 shadow-sm"
                          : isDarkMode
                            ? "text-gray-400 hover:text-gray-200"
                            : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      FR
                    </button>
                  </div>
                </div>

                <div className="text-center space-y-3 pt-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient shadow-sm">
                        <Lock className="h-8 w-8 text-white" />
                      </div>
                    <h1 className="leading-tight">
                        <span className="text-3xl text-brand-gradient font-extrabold tracking-wide">GO-IMAGO</span>
                    </h1>
                    <p className={`transition-colors duration-300 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {t.subtitle}
                    </p>
                  </div>

                  <form onSubmit={validateLogin} className="space-y-5">
                      <div className="space-y-2">
                          <Label htmlFor="email" className={`text-sm font-medium transition-colors duration-300 ${
                            isDarkMode ? 'text-gray-200' : 'text-gray-800'
                          }`}>
                              {t.emailLabel}
                          </Label>
                          <div className="relative">
                              <Mail className={`absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 transform z-10 pointer-events-none transition-colors duration-300 ${
                                isDarkMode ? 'text-gray-500' : 'text-gray-400'
                              }`} />
                              <InputGlow
                                  onChange={(e) => {
                                      setEmail(e.target.value);
                                  }}
                                  id="email"
                                  type="email"
                                  placeholder={t.emailPlaceholder}
                                  className={`pl-11 transition-colors duration-300 ${
                                    isDarkMode
                                      ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-400'
                                      : ''
                                  }`}
                              />
                          </div>
                      </div>

                      <div className="space-y-2">
                          <Label htmlFor="password" className={`text-sm font-medium transition-colors duration-300 ${
                            isDarkMode ? 'text-gray-200' : 'text-gray-800'
                          }`}>
                              {t.passwordLabel}
                          </Label>
                          <div className="relative">
                              <Lock className={`absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 transform z-10 pointer-events-none transition-colors duration-300 ${
                                isDarkMode ? 'text-gray-500' : 'text-gray-400'
                              }`} />
                              <InputGlow
                                  onChange={(e) => {
                                      setPassword(e.target.value);
                                  }}
                                  id="password"
                                  type={showPassword ? 'text' : 'password'}
                                  placeholder="••••••••"
                                  className={`pl-11 pr-11 transition-colors duration-300 ${
                                    isDarkMode
                                      ? 'bg-gray-700 border-gray-600 text-white placeholder:text-gray-400'
                                      : ''
                                  }`}
                              />
                              <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute top-1/2 right-4 -translate-y-1/2 transform z-10"
                              >
                                  {showPassword ? (
                                      <EyeOff className={`h-5 w-5 transition-colors duration-300 ${
                                        isDarkMode ? 'text-gray-500' : 'text-gray-400'
                                      }`} />
                                  ) : (
                                      <Eye className={`h-5 w-5 transition-colors duration-300 ${
                                        isDarkMode ? 'text-gray-500' : 'text-gray-400'
                                      }`} />
                                  )}
                              </button>
                          </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
                          <div className="flex items-center space-x-2">
                              <Checkbox id="remember" className={isDarkMode ? 'border-gray-500' : ''} />
                              <Label htmlFor="remember" className={`text-sm font-medium transition-colors duration-300 ${
                                isDarkMode ? 'text-gray-200' : 'text-gray-800'
                              }`}>
                                  {t.rememberMe}
                              </Label>
                          </div>
                          <Link href="#" className={`text-sm font-medium hover:underline transition-colors duration-300 ${
                            isDarkMode ? 'text-purple-400' : 'text-indigo-700'
                          }`}>
                            {t.forgotPassword}
                          </Link>
                      </div>

                      <Button
                          type="submit"
                          disabled={loading}
                          className="hover-shimmer w-full py-3 text-sm font-medium text-white rounded-md bg-brand-gradient hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                      >
                          {loading ? t.authenticating : t.signIn}
                      </Button>
                  </form>

                  <div className={`text-center text-sm transition-colors duration-300 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-800'
                  }`}>
                       {t.noAccount + " "}
                       <Link href="/register" className={`font-medium hover:underline focus:outline-none transition-colors duration-300 ${
                         isDarkMode ? 'text-purple-400' : 'text-indigo-700'
                       }`}>
                           {t.signUp}
                      </Link>
                  </div>
              </div>
          </div>
          <ToastContainer theme={isDarkMode ? 'dark' : 'light'} />
        </>
  );
}
