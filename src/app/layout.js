'use client'
import localFont from 'next/font/local';
import { createGlobalStyle } from 'styled-components';

// Load fonts
const akzidenzBold = localFont({
  src: './AkzidGroCFFBol.otf',
  display: 'swap',
  variable: '--font-akzidenz-bold', // Custom CSS variable
  weight: "700",
});

const akzidenzMed = localFont({
  src: './AkzidGroCFFMd.otf',
  display: 'swap',
  variable: '--font-akzidenz-medium',
  weight: "500",
});

const akzidenzReg = localFont({
  src: './AkzidGroCFFReg.otf',
  display: 'swap',
  variable: '--font-akzidenz-regular', // Custom CSS variable
  weight: "300",
});

// Create global styles to apply fonts
const GlobalStyle = createGlobalStyle`
  html.loading .landing-page {
    opacity: 0;
    visibility: hidden;
  }

  html.loaded .landing-page {
    opacity: 1;
    visibility: visible;
    transition: opacity 0.5s ease;
  }

  body {
    background-color: rgb(77, 11, 91);
  }

  h1 {
    font-family: var(--font-akzidenz-bold), Arial, sans-serif;
  }

  h2 {
    font-family: var(--font-akzidenz-medium), Arial, sans-serif;
  }

  p {
    font-family: var(--font-akzidenz-regular), Arial, sans-serif;
  }

  label {
    font-family: var(--font-akzidenz-regular), Arial, sans-serif;
  }
`;



export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`loading ${akzidenzBold.variable} ${akzidenzMed.variable} ${akzidenzReg.variable}`}>
      <body>
        <GlobalStyle />
        {children}
      </body>
    </html>
  );
}