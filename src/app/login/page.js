'use client';
import styled, { keyframes } from 'styled-components';
import { useRef, useEffect, useState } from "react";
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginSignupPage() {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createName, setName] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signupError, setSignupError] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const router = useRouter();

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (data.userId) {
        router.push(`/user/${data.userId}`);
      } else {
        setLoginError('We couldn’t recall those login details. Mind trying again?');
      }
    } catch (error) {
      console.error("Login error:", error);
      setLoginError('We couldn’t recall those login details. Mind trying again?');
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setSignupError('');

    if (!isValidEmail(createEmail)) {
      setSignupError('Please use an email that ends in .com, .org, or .edu.');
      return;
    }
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: createEmail, password: createPassword, name: createName }),
      });
      const data = await res.json();
      if (data.userId) {
        router.push(`/user/${data.userId}`);
      } else {
        setSignupError(data.error || '🌸 We couldn’t create your account. Try again?');
      }
    } catch (error) {
      console.error("Account creation error:", error);
    }
  };

  const handleReturnHome = () => {
    router.push("/");
  };

  function isValidEmail(email) {
    return /\.(com|org|edu)$/i.test(email);
  }

  return (
    <PageContainer>
      <HeaderBar>
        <img src="/logo.svg" height="30" width="30" />
        <Title onClick={handleReturnHome}>Memory Lane.</Title>
      </HeaderBar>
      <MainContent>
        <Repel mouse={mousePosition}>
          <Panel>
            <Header>Login</Header>
            <Form onSubmit={handleLogin}>
              {loginError && <ErrorMessage>{loginError}</ErrorMessage>}
              <Input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
              <Input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <Button type="submit">Login</Button>
            </Form>
          </Panel>
        </Repel>

        <Repel mouse={mousePosition}>
          <Panel>
            <Header>Create Account</Header>
            <Form onSubmit={handleCreateAccount}>
              {signupError && <ErrorMessage>{signupError}</ErrorMessage>}
              <Input
                type="email"
                placeholder="Email"
                value={createEmail}
                onChange={(e) => setCreateEmail(e.target.value)}
                required
              />
              <Input
                type="password"
                placeholder="Password"
                value={createPassword}
                onChange={(e) => setCreatePassword(e.target.value)}
                required
              />
              <Input
                type="text"
                placeholder="Name"
                value={createName}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Button type="submit">Create Account</Button>
            </Form>
          </Panel>
        </Repel>
      </MainContent>
    </PageContainer>
  );
}


// ---------------- REPEL COMPONENT ----------------

function Repel({ children, mouse }) {
  const ref = useRef();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const elementCenterX = rect.left + rect.width / 2;
    const elementCenterY = rect.top + rect.height / 2;

    const dx = mouse.x - elementCenterX;
    const dy = mouse.y - elementCenterY;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const force = Math.min(3 / distance, 0.5); // More subtle than landing page

    setOffset({
      x: -dx * force,
      y: -dy * force,
    });
  }, [mouse]);

  return (
    <div
      ref={ref}
      style={{
        transform: `translate(${offset.x}px, ${offset.y}px)`,
        transition: "transform 0.3s ease-out",
      }}
    >
      {children}
    </div>
  );
}


// ----------------- STYLED COMPONENTS -----------------

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const ErrorMessage = styled.p`
  background-color: #ffe6e6;
  color: #990000;
  padding: 0.75rem 1rem;
  border-left: 4px solid #ff9999;
  border-radius: 4px;
  font-size: 0.9rem;
  margin: 0;
`;

const Header = styled.h2`
  margin-bottom: 0.5rem;
`;

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const HeaderBar = styled.div`
  position: fixed;
  background: linear-gradient(to bottom, rgb(43, 3, 51), rgb(77, 11, 91));
  color: #f8f8f8;
  top: 0;
  left: 0;
  padding: 1rem 2rem;
  display: flex;
  align-items: center;
  width: 100%;
`;

const Title = styled.h1`
  font-size: 2rem;
  margin: 0;
  cursor: pointer;
`;

const MainContent = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-grow: 1;
  gap: 6rem;
  padding: 2rem;
`;

const Panel = styled.div`
  width: 400px;
  padding: 2rem;
  background: #f5f5f5;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  color: #333;
  opacity: 0;
  animation: ${fadeIn} 0.8s ease-out forwards;
  animation-delay: 0.5s;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const Button = styled.button`
  padding: 0.75rem;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background-color: #45a049;
  }
`;
