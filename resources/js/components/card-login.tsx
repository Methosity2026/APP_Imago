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
      <div className="flex w-full justify-center">
          <div className="flex h-screen w-full justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
              <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-6 shadow-lg">
                  <div className="space-y-3 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary">
                          <Lock className="h-8 w-8 text-primary-foreground" />
                      </div>
                      <h1 className="text-2xl font-bold">Secure Login</h1>
                      <p className="text-sm text-muted-foreground">Access your account securely</p>
                  </div>

                  <form onSubmit={validateLogin} className="space-y-5">
                      <div className="space-y-2">
                          <Label htmlFor="email" className="text-sm font-medium">
                              Email Address
                          </Label>
                          <div className="relative">
                              <Mail className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-muted-foreground" />
                              <Input
                                  onChange={(e) => {
                                      setEmail(e.target.value);
                                  }}
                                  id="email"
                                  type="email"
                                  placeholder="your@email.com"
                                  className="h-12 pl-10"
                              />
                          </div>
                      </div>

                      <div className="space-y-2">
                          <Label htmlFor="password" className="text-sm font-medium">
                              Password
                          </Label>
                          <div className="relative">
                              <Lock className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-muted-foreground" />
                              <Input
                                  onChange={(e) => {
                                      setPassword(e.target.value);
                                  }}
                                  id="password"
                                  type={showPassword ? 'text' : 'password'}
                                  placeholder="••••••••"
                                  className="h-12 pr-10 pl-10"
                              />
                              <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute top-1/2 right-3 -translate-y-1/2 transform"
                              >
                                  {showPassword ? (
                                      <EyeOff className="h-5 w-5 text-muted-foreground" />
                                  ) : (
                                      <Eye className="h-5 w-5 text-muted-foreground" />
                                  )}
                              </button>
                          </div>
                      </div>

                      <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                              <Checkbox id="remember" />
                              <Label htmlFor="remember" className="text-sm">
                                  Remember me
                              </Label>
                          </div>
                          <button className="text-sm text-primary hover:underline">Forgot password?</button>
                      </div>

                      <Button type="submit" disabled={loading} className="h-12 w-full text-base font-medium disabled:bg-gray-500" size="lg">
                          {loading ? 'Authenticating...' : 'Sign In'}
                      </Button>
                  </form>

                  <div className="text-center">
                      <span className="text-sm text-muted-foreground">{"Don't have an account? "}</span>
                      <Link href="/register">
                          <button className="text-sm font-medium text-primary hover:underline">Sign up here</button>
                      </Link>
                  </div>
              </div>
          </div>
          <ToastContainer />
      </div>
  );
}
