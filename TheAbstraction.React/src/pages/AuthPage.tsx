import type * as React from "react";
import { useState } from "react";
import { Link } from "react-router";
import { FaFacebookF } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ApiLoginResult,
  type AuthMode,
  type AuthSession,
} from "@/features/auth/types";
import { authRequest } from "@/features/auth/api";
import { tokenHasAdminRole } from "@/features/auth/session";
import { PostImage } from "@/features/feed/components/PostImage";

import { BalatroCard } from '@/components/BalatroCard'

export function AuthPage({
  mode,
  onAuthenticated,
}: {
  mode: AuthMode;
  onAuthenticated: (session: AuthSession) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    const data = new FormData(event.currentTarget);
    try {
      if (mode === "forgot") {
        await authRequest<void>("/auth/forgot-password", {
          email: String(data.get("email")).trim(),
        });
        setSuccess(
          "Nếu email này đã đăng ký, hướng dẫn đặt lại mật khẩu sẽ được gửi đến hộp thư của bạn.",
        );
        return;
      }
      const userName = String(data.get("userName")).trim();
      const password = String(data.get("password"));
      if (mode === "register") {
        const fullName = String(data.get("fullName")).trim();
        const email = String(data.get("email")).trim();
        const confirmationPassword = String(data.get("confirmationPassword"));
        if (password !== confirmationPassword)
          throw new Error("Mật khẩu xác nhận chưa khớp.");
        await authRequest<void>("/users", {
          fullName,
          userName,
          email,
          password,
          confirmationPassword,
          roles: ["user"],
        });
      }
      const result = await authRequest<ApiLoginResult>("/auth/login", {
        userName,
        password,
      });
      if (mode === "admin" && !tokenHasAdminRole(result.token)) {
        setError("Tài khoản này chưa được cấp quyền quản trị viên.");
        return;
      }
      onAuthenticated({
        ...result,
        name: result.name || String(data.get("fullName") || userName),
        userName: result.name || userName,
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không thể hoàn tất yêu cầu. Vui lòng thử lại.",
      );
    } finally {
      setBusy(false);
    }
  };

  const signInWithProvider = (provider: "google" | "facebook") => {
    const url =
      provider === "google"
        ? import.meta.env.VITE_GOOGLE_AUTH_URL
        : import.meta.env.VITE_FACEBOOK_AUTH_URL;
    if (url) window.location.assign(url);
    else
      setError(
        `Đăng nhập ${provider === "google" ? "Google" : "Facebook"} chưa được cấu hình ở máy chủ.`,
      );
  };

  const title =
    mode === "admin"
      ? "Đăng nhập quản trị"
      : mode === "login"
        ? "Chào bạn trở lại"
        : mode === "register"
          ? "Tạo tài khoản mới"
          : "Đặt lại mật khẩu";
  const subtitle =
    mode === "admin"
      ? "Đăng nhập bằng tài khoản được cấp quyền admin để tiếp tục."
      : mode === "login"
        ? "Đăng nhập để tiếp tục lưu những điều bạn yêu thích."
        : mode === "register"
          ? "Tạo một không gian riêng cho những ý tưởng của bạn."
          : "Nhập email đã đăng ký, chúng tôi sẽ gửi hướng dẫn đặt lại.";
  const field = (
    name: string,
    label: string,
    props: React.ComponentProps<"input"> = {},
  ) => (
    <div className="grid gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        required
        {...props}
        className="h-11 text-sm sm:h-12 sm:text-base"
      />
    </div>
  );

  return (
    <main className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
      {/* Left: lá bài phủ hết nửa trái */}
      <section className="relative hidden min-h-dvh overflow-hidden lg:block">
        <BalatroCard
          fill
          alwaysAnimate
          src="https://i.pinimg.com/1200x/77/48/d0/7748d03c4bfb33080f23651a68794762.jpg"
          alt="Anime character"
        />
      </section>

      {/* Right: Authentication */}
      <section className="flex min-h-dvh items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <Card
          className="
        w-full max-w-md
        gap-5
        p-5
        sm:max-w-lg sm:p-8
        lg:p-10
      "
        >
          <div className="grid gap-2">
            <h2 className="text-2xl font-semibold sm:text-3xl">{title}</h2>

            <p className="text-sm leading-relaxed opacity-70 sm:text-base">
              {subtitle}
            </p>
          </div>

          {mode === "login" && (
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 sm:h-12"
                onClick={() => signInWithProvider("google")}
              >
                <FcGoogle />
                Google
              </Button>

              <Button
                type="button"
                variant="outline"
                className="h-11 sm:h-12"
                onClick={() => signInWithProvider("facebook")}
              >
                <FaFacebookF />
                Facebook
              </Button>
            </div>
          )}

          <form className="grid gap-4" onSubmit={submit}>
            {mode === "register" &&
              field("fullName", "Tên hiển thị", {
                autoComplete: "name",
                minLength: 2,
                maxLength: 80,
              })}

            {(mode === "register" || mode === "forgot") &&
              field("email", "Email", {
                type: "email",
                autoComplete: "email",
              })}

            {mode !== "forgot" &&
              field(
                "userName",
                mode === "admin" ? "Email hoặc tên đăng nhập" : "Tên đăng nhập",
                {
                  autoComplete: "username",
                  minLength: 3,
                },
              )}

            {mode !== "forgot" &&
              field("password", "Mật khẩu", {
                type: "password",
                minLength: 6,
                autoComplete:
                  mode === "register" ? "new-password" : "current-password",
              })}

            {mode === "register" &&
              field("confirmationPassword", "Nhập lại mật khẩu", {
                type: "password",
                minLength: 6,
                autoComplete: "new-password",
              })}

            {(mode === "login" || mode === "admin") && (
              <Link
                to="/forgot-password"
                className="text-right text-sm hover:underline"
              >
                Quên mật khẩu?
              </Link>
            )}

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            {success && (
              <p role="status" className="text-sm text-primary">
                {success}
              </p>
            )}

            <Button
              type="submit"
              className="h-11 w-full text-base sm:h-12"
              disabled={busy}
            >
              {busy
                ? "Đang xử lý…"
                : mode === "register"
                  ? "Tạo tài khoản"
                  : mode === "forgot"
                    ? "Gửi hướng dẫn"
                    : "Đăng nhập"}
            </Button>
          </form>

          <p className="text-center text-sm">
            {mode === "login" ? (
              <>
                Chưa có tài khoản?{" "}
                <Link to="/register" className="font-medium hover:underline">
                  Đăng ký
                </Link>
              </>
            ) : (
              <Link to="/login" className="hover:underline">
                Quay lại đăng nhập
              </Link>
            )}
          </p>
        </Card>
      </section>
    </main>
  );
}
