"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Lock, Mail, Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { Link } from "@inertiajs/react"
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import { setCookie } from "@/helpers"
import { router } from "@inertiajs/react";

export function CardLogin() {
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
                toast.success('Login succeeded!');
                router.visit('/matches');
            }else{
                toast.error('Login credentials invalid, please try again');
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
        <div className="flex items-center justify-center min-h-screen bg-page-soft">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md ring-1 ring-black/5">
                <div className="text-center space-y-3">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient shadow-sm">
                        <Lock className="h-8 w-8 text-white" />
                      </div>
                    <h1 className="leading-tight">
                        <span className="text-3xl text-brand-gradient text-reflection text-glow font-extrabold tracking-wide">GO-IMAGO</span>
                    </h1>
                    <p className="text-gray-700">Sign in to continue to your account</p>
                  </div>

                  <form onSubmit={validateLogin} className="space-y-5">
                      <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium text-gray-800">
                              Email Address
                          </Label>
                          <div className="relative">
                              <Mail className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                              <Input
                                  onChange={(e) => {
                                      setEmail(e.target.value);
                                  }}
                                  id="email"
                                  type="email"
                                  placeholder="your@email.com"
                                  className="h-12 pl-10 bg-white text-gray-900 placeholder:text-gray-500 border-gray-300 focus-visible:border-2 focus-visible:border-gray-400 dark:bg-white dark:text-gray-900 dark:placeholder:text-gray-500"
                              />
                          </div>
                      </div>

                      <div className="space-y-2">
                          <Label htmlFor="password" className="text-sm font-medium text-gray-800">
                              Password
                          </Label>
                          <div className="relative">
                              <Lock className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                              <Input
                                  onChange={(e) => {
                                      setPassword(e.target.value);
                                  }}
                                  id="password"
                                  type={showPassword ? 'text' : 'password'}
                                  placeholder="••••••••"
                                  className="h-12 pr-10 pl-10 bg-white text-gray-900 placeholder:text-gray-500 border-gray-300 focus-visible:border-2 focus-visible:border-gray-400 dark:bg-white dark:text-gray-900 dark:placeholder:text-gray-500"
                              />
                              <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute top-1/2 right-3 -translate-y-1/2 transform"
                              >
                                  {showPassword ? (
                                      <EyeOff className="h-5 w-5 text-gray-400" />
                                  ) : (
                                      <Eye className="h-5 w-5 text-gray-400" />
                                  )}
                              </button>
                          </div>
                      </div>

                      <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                              <Checkbox id="remember" />
                              <Label htmlFor="remember" className="text-sm font-medium text-gray-800">
                                  Remember me
                              </Label>
                          </div>
                          <Link href="#" className="text-sm font-medium text-indigo-700 hover:underline">
                            Forgot password?
                          </Link>
                      </div>

                      <Button
                          type="submit"
                          disabled={loading}
                          className="hover-shimmer w-full py-3 text-sm font-medium text-white rounded-md bg-brand-gradient hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                      >
                          {loading ? 'Authenticating...' : 'Sign In'}
                      </Button>
                  </form>

                  <div className="text-center text-sm text-gray-800">
                       {"Don't have an account? "}
                       <Link href="/register" className="font-medium text-indigo-700 hover:underline focus:outline-none">
                           Sign up here
                      </Link>
                  </div>
              </div>
          </div>
          <ToastContainer />
        </>
  );
}
