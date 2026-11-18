import { useState } from 'react'
import { Link } from 'react-router'
import './LoginPage.css'

function LoginForm({ audience }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!username.trim()) nextErrors.username = '아이디 또는 이메일을 입력해 주세요.'
    if (!password) nextErrors.password = '비밀번호를 입력해 주세요.'
    setErrors(nextErrors)
    setNotice(Object.keys(nextErrors).length === 0
      ? '로그인 API가 아직 연결되지 않아 로그인할 수 없습니다.'
      : '')
  }

  function updateUsername(event) {
    setUsername(event.target.value)
    if (errors.username) setErrors(current => ({ ...current, username: '' }))
    setNotice('')
  }

  function updatePassword(event) {
    setPassword(event.target.value)
    if (errors.password) setErrors(current => ({ ...current, password: '' }))
    setNotice('')
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <div className="login-field">
        <label htmlFor={`${audience}-username`}>아이디 또는 이메일</label>
        <input
          id={`${audience}-username`}
          name="username"
          type="text"
          autoComplete="username"
          placeholder="아이디 또는 이메일을 입력해 주세요"
          value={username}
          onChange={updateUsername}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={errors.username ? `${audience}-username-error` : undefined}
        />
        {errors.username && <p className="login-field-error" id={`${audience}-username-error`}>{errors.username}</p>}
      </div>

      <div className="login-field">
        <label htmlFor={`${audience}-password`}>비밀번호</label>
        <div className="login-password-control">
          <input
            id={`${audience}-password`}
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="비밀번호를 입력해 주세요"
            value={password}
            onChange={updatePassword}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? `${audience}-password-error` : undefined}
          />
          <button
            className="login-password-toggle"
            type="button"
            onClick={() => setShowPassword(value => !value)}
            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
            aria-pressed={showPassword}
          >
            {showPassword ? '숨기기' : '표시'}
          </button>
        </div>
        {errors.password && <p className="login-field-error" id={`${audience}-password-error`}>{errors.password}</p>}
      </div>

      <div className="login-feedback" aria-live="polite" role={notice ? 'status' : undefined}>
        {notice || '로그인 기능은 인증 API 연결 후 사용할 수 있습니다.'}
      </div>
      <button className="login-submit" type="submit">로그인</button>
    </form>
  )
}

export function CustomerLoginPage() {
  return (
    <main className="login-page login-page--customer">
      <Link className="login-wordmark" to="/" aria-label="FORMA HOME 메인">FORMA HOME</Link>
      <section className="login-panel" aria-labelledby="customer-login-title">
        <p className="login-eyebrow">WELCOME HOME</p>
        <h1 id="customer-login-title">로그인</h1>
        <p className="login-intro">FORMA HOME에 오신 것을 환영합니다.</p>
        <LoginForm audience="customer" />
        <div className="login-future-links" aria-label="추후 제공 기능">
          <span>회원가입</span><span aria-hidden="true">·</span><span>아이디·비밀번호 찾기</span>
        </div>
        <p className="login-future-note">회원가입과 계정 찾기는 추후 제공됩니다.</p>
      </section>
      <Link className="login-back-link" to="/">쇼핑몰로 돌아가기</Link>
    </main>
  )
}

export function AdminLoginPage() {
  return (
    <main className="login-page login-page--admin">
      <section className="login-admin-shell" aria-labelledby="admin-login-title">
        <div className="login-admin-brand">
          <span className="login-admin-wordmark">FORMA HOME</span>
          <span className="login-admin-label">ADMIN</span>
          <p>상품과 쇼핑몰 운영을 위한 관리자 로그인입니다.</p>
        </div>
        <div className="login-admin-content">
          <p className="login-eyebrow">ADMIN ACCESS</p>
          <h1 id="admin-login-title">관리자 로그인</h1>
          <p className="login-intro">관리자 계정 정보를 입력해 주세요.</p>
          <LoginForm audience="admin" />
          <Link className="login-back-link" to="/">쇼핑몰로 돌아가기</Link>
        </div>
      </section>
    </main>
  )
}
