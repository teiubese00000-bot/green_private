import { Link, useNavigate } from "react-router";
import { getCsrfToken } from "../api/csrf";
import "./AdminLoginPage.css";
import { useRef, useState } from "react";

export default function AdminLoginPage() {
  const [status, setStatus] = useState("idle");
  const [userId, setUserId] = useState("");
  const [servicePassword, setServicePassword] = useState("");
  // API 연결 시 startPolling에서 성공 후 관리자 목록으로 이동할 때 사용합니다.
  // eslint-disable-next-line no-unused-vars
  const pollingRef = useRef(null); // 반복타이머 반호표 보관함
  const navigate = useNavigate();

  // TODO(사용자 작성): POST /api/auth/x1280/start 호출 → servicePassword 저장 → status 'waiting'
  // eslint-disable-next-line no-unused-vars

  async function handleStart(e) {
    const csrfToken = await getCsrfToken(); //창구에서 암구호 받아오기

    const res = await fetch("/api/auth/x1280/start", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": csrfToken, // 암구호 내기
      },
      body: JSON.stringify({ userId }),
    });
    if (!res.ok) {
      setStatus("failed");
      return;
    }
    const data = await res.json();
    setServicePassword(data.servicePassword);
    setStatus("waiting");
    startPolling();
  }

  // TODO(사용자 작성): 2초마다 GET /api/auth/x1280/result → SUCCESS면 navigate('/admin'), EXPIRED/FAILED면 상태 변경
  // eslint-disable-next-line no-unused-vars
  function startPolling() {
    pollingRef.current = setInterval(async () => {
      const res = await fetch("/api/auth/x1280/result");
      const data = await res.json();

      if (data.status === "WAITING") return;

      clearInterval(pollingRef.current);

      if (data.status === "SUCCESS") {
        navigate("/admin/products");
      } else if (data.status === "EXPIRED") {
        setStatus("expired");
      } else {
        setStatus("failed");
      }
    }, 2000);
  }

  function submitStart(event) {
    event.preventDefault();
    handleStart(event);
  }

  function cancelLogin() {
    clearInterval(pollingRef.current);
    setServicePassword("");
    setStatus("idle");
  }

  function retryLogin() {
    setServicePassword("");
    setStatus("idle");
  }

  return (
    <main className="x1280-login-page">
      <section className="x1280-login-card" aria-labelledby="x1280-login-title">
        <Link className="x1280-login-brand" to="/" aria-label="FORMA HOME 메인">
          FORMA HOME
        </Link>

        {status === "idle" && (
          <div className="x1280-login-content">
            <p className="x1280-login-eyebrow">ADMIN ACCESS</p>
            <h1 id="x1280-login-title">관리자 로그인</h1>
            <p className="x1280-login-description">
              관리자 아이디를 입력하고 휴대폰으로 승인해 주세요.
            </p>

            <form className="x1280-login-form" onSubmit={submitStart}>
              <label htmlFor="admin-user-id">관리자 아이디</label>
              <input
                id="admin-user-id"
                name="userId"
                type="text"
                autoComplete="username"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                placeholder="관리자 아이디 입력"
              />
              <button className="x1280-login-primary" type="submit">
                휴대폰으로 로그인
              </button>
            </form>
          </div>
        )}

        {status === "waiting" && (
          <div className="x1280-login-content" aria-live="polite">
            <p className="x1280-login-eyebrow">PHONE APPROVAL</p>
            <h1 id="x1280-login-title">휴대폰 승인을 기다리고 있어요</h1>
            <p className="x1280-login-description">
              X.1280 앱에서 아래 번호가 같은지 확인하고 승인하세요.
            </p>
            <p className="x1280-service-password" aria-label="서비스 비밀번호">
              {servicePassword}
            </p>
            <p className="x1280-login-time">
              남은 시간 <strong>60초</strong>
            </p>
            <button
              className="x1280-login-secondary"
              type="button"
              onClick={cancelLogin}
            >
              취소
            </button>
          </div>
        )}

        {status === "expired" && (
          <div className="x1280-login-content" aria-live="polite">
            <p className="x1280-login-eyebrow">REQUEST EXPIRED</p>
            <h1 id="x1280-login-title">시간이 지났습니다</h1>
            <p className="x1280-login-description">
              다시 로그인 요청을 시작해 주세요.
            </p>
            <button
              className="x1280-login-primary"
              type="button"
              onClick={retryLogin}
            >
              다시 시도
            </button>
          </div>
        )}

        {status === "failed" && (
          <div className="x1280-login-content" aria-live="polite">
            <p className="x1280-login-eyebrow">SIGN IN FAILED</p>
            <h1 id="x1280-login-title">로그인하지 못했습니다</h1>
            <p className="x1280-login-description">
              다시 로그인 요청을 시작해 주세요.
            </p>
            <button
              className="x1280-login-primary"
              type="button"
              onClick={retryLogin}
            >
              다시 시도
            </button>
          </div>
        )}

        <Link className="x1280-login-back" to="/">
          쇼핑몰로 돌아가기
        </Link>
      </section>
    </main>
  );
}
