import { useRouter } from 'next/navigation';
import styled from 'styled-components';


const SignOutButton = () => {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      const response = await fetch('/api/users/logout', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Sign-out successful, redirect to the login page
        router.push('/login'); 
      } else {
        // Handle sign-out error
        console.error('Sign-out failed');
        // Do nothing for now
      }
    } catch (error) {
      console.error('An error occurred during sign-out:', error);
      // Do nothing for now
    }
  };

  return (
    <StyledButton onClick={handleSignOut}>
      Sign Out
    </StyledButton>
  );
};

const StyledButton = styled.button`
  background: none;
  border: none;
  border-radius: 5px;
  color: white;
  text-align: left;
  padding: 8px;
  cursor: pointer;
  width: 100%;
  &:hover {
    background-color: white;
    color: black;
  }
`;

export default SignOutButton;
