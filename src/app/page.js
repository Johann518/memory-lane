'use client';

import React, { useState, useEffect, useRef } from "react";
import styled, { keyframes } from "styled-components";
import localFont from 'next/font/local';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import "./globals.css";

// Load fonts
const akzidenzBold = localFont({ src: './AkzidGroCFFBol.otf' });
const akzidenzReg = localFont({ src: './AkzidGroCFFReg.otf' });
const akzidenzMed = localFont({ src: './AkzidGroCFFMd.otf' });

export default function Landing() {
    const router = useRouter();
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    const handleLogin = () => {
        router.push("/login");
    };

    useEffect(() => {
        document.documentElement.classList.remove('loading');
        document.documentElement.classList.add('loaded');

        const handleMouseMove = (e) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    return (
        <StyledDivParent className="landing-page">
            <Header>
                <LoginSignupButton onClick={handleLogin}>Login/Signup</LoginSignupButton>
            </Header>

            <StyledDiv>
                <Repel mouse={mousePosition}>
                    <StyledHeader1>Welcome to Memory Lane.</StyledHeader1>
                </Repel>

                <Repel mouse={mousePosition}>
                    <ContentContainer>
                        <img src="/logo.svg" height="100" width="100" />
                    </ContentContainer>
                </Repel>

                <Repel mouse={mousePosition}>
                    <ContentContainer>
                        <p className={akzidenzMed.className} style={{ width: "55%", fontSize: "1rem", lineHeight: "1.5rem" }}>
                            An image uploading/sharing site for parents to share
                            images of their family to be stored remotely on a server. Images are sorted
                            by the user into profiles. Profiles can be shared to other users with profile-keys.
                            Profile-keys are passwords which are required to access other users' profiles.
                            Users must make Usernames and Passwords for their 
                            Memory Lane Accounts — this ensures that user's photos are secure and protected
                            from strangers.
                        </p>
                    </ContentContainer>
                </Repel>

                <Repel mouse={mousePosition}>
                    <FooterTextContainer>
                        <p>Are you ready to stroll into Memory Lane?</p>
                    </FooterTextContainer>
                </Repel>

                <Repel mouse={mousePosition}>
                    <FooterTextContainer>
                        <Link href="/login" passHref>
                            <ClickableText>Log in or signup now.</ClickableText>
                        </Link>
                    </FooterTextContainer>
                </Repel>


            </StyledDiv>
        </StyledDivParent>
    );
}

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
        const force = Math.min(3 / distance, 0.75); // Subtle repel

        setOffset({
            x: -dx * force,
            y: -dy * force
        });
    }, [mouse]);

    return (
        <div ref={ref} style={{
            transform: `translate(${offset.x}px, ${offset.y}px)`,
            transition: "transform 0.2s ease-out"
        }}>
            {children}
        </div>
    );
}

// Animations
const fadeInGrow = keyframes`
  from { opacity: 0; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1); }
`;

const fadeInDown = keyframes`
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const fadeInRight = keyframes`
  from { opacity: 0; transform: translateX(30px); }
  to { opacity: 1; transform: translateX(0); }
`;

// Layout
const StyledDivParent = styled.div`
    min-height: calc(100vh - 80px);
    padding-top: 80px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 2rem;

    @media (max-height: 600px) {
        justify-content: flex-start;
    }
`;

const Header = styled.header`
    display: flex;
    justify-content: flex-end;
    align-items: center;
    background: linear-gradient(to bottom, rgb(43, 3, 51), rgb(77, 11, 91));
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
`;

const LoginSignupButton = styled.button`
    margin: 2rem;
    background-color: rgba(43, 3, 51, 0);
    height: 50px;
    width: 125px;
    color: lightGray;
    border: none;
    border-radius: 5px;
    transition: background 0.3s;
    opacity: 0;
    animation: ${fadeInRight} 1s ease-out forwards;
    animation-delay: 2.5s;

    &:hover {
        background-color: rgb(137, 22, 160);
        color: #f8f8f8;
        cursor: pointer;
    }
`;

const StyledDiv = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 2rem;
    color: #f8f8f8;
    text-align: center;
`;

const StyledHeader1 = styled.h1`
    font-size: 5rem;
    color: #f8f8f8;
    text-align: center;
    word-break: break-word;
    opacity: 0;
    animation: ${fadeInGrow} 1s ease-out forwards;
    animation-delay: 0.5s;

    @media (max-width: 600px) {
        font-size: 3rem;
    }

    @media (max-width: 400px) {
        font-size: 2rem;
    }
`;

const ContentContainer = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    opacity: 0;
    animation: ${fadeInDown} 1s ease-out forwards;
    animation-delay: 1s;

    p {
        margin: 0;
    }
`;

const FooterTextContainer = styled.div`
    opacity: 0;
    animation: ${fadeInUp} 1s ease-out forwards;
    animation-delay: 2s;
`;

const ClickableText = styled.p`
    background-color: white;
    color: black;
    padding: 0.5rem 1rem;
    border-radius: 10px;
    font-size: 1.25rem;
    margin-top: 2rem;
    text-decoration: none;
    cursor: pointer;
    transition: background-color 0.3s, color 0.3s;

    &:hover {
        background-color: #f0f0f0;
    }
`;
