'use client';
import { useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import styled from "styled-components";
import { FaBars } from 'react-icons/fa';

import ProfileList from '../../components/ProfileList';
import SignOutButton from '@/app/components/SignOutButton';

export default function UserPage() {
  const { userId } = useParams();
  const [profiles, setProfiles] = useState([]);
  const [userName, setName] = useState('');
  const [activeTab, setActiveTab] = useState("yourProfiles");
  const [menuOpen, setMenu] = useState(false);
  const menuRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch profiles based on the active tab ("yourProfiles" or "sharedProfiles")
  useEffect(() => {
    // Check 2: Verify userId is defined
    if (!userId) {
      console.error("UserId is not defined.");
      setError("UserId is not defined.");
      setIsLoading(false);
      return;
    }
    /**
     * Fetches a user's profiles.
     */
    async function fetchProfiles() {
      setIsLoading(true);
      setError(null);
      
      let endpoint = '';
      if (activeTab === "yourProfiles") {
        endpoint = `/api/profiles?userId=${userId}`;
      } else if (activeTab === "sharedProfiles") {
        endpoint = `/api/profiles/shared-profiles?userId=${userId}`;
      }
      
      try {
        const res = await fetch(endpoint);
        if (!res.ok) {
          const responseText = await res.text();
          console.error("Error response text:", responseText);
          throw new Error(`Failed to fetch profiles: ${res.status}`);
        }
        
        const data = await res.json();
        if (data.profiles) {
          setProfiles(data.profiles);
        } else {
          console.error("Response does not contain profiles property:", data);
        }
      } catch (error) {
        console.error("Error fetching profiles:", error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchProfiles();
  }, [userId, activeTab]);
  useEffect(() => {
    if (!userId) return;
    
    /**
     * TO FETCH A USER'S NAME
     */
    async function fetchName() {
      try {
        const res = await fetch(`/api/users/?userId=${userId}`);
        if (!res.ok) {
          throw new Error('Failed to fetch user data');
        }
        const data = await res.json();
        if (data.name) {
          setName(data.name);
        } else {
          console.error('Name not found in user data:', data);
        }
      } catch (error) {
        console.error('Failed to fetch user name:', error);
      }
    }
  
    fetchName();
  }, [userId]);
  

  /**
   * Handler to add a new profile.
   * @param {*} name 
   * @param {*} image 
   * @param {*} id 
   */
  const handleAddProfile = (name, image, id) => {
    setProfiles(prev => [...prev, { id, name, image }]);
  };

  /**
   * Handles removing a profile.
   *  */ 
  const handleRemoveProfile = (id) => {
    setProfiles(prev => prev.filter(profile => profile.id !== id));
  };

  return (
    <StyledDiv>
      <NavBar>
        <StyledImg src="/logo.svg" alt="Logo" />
        <TabButton
          onClick={() => setActiveTab("yourProfiles")}
          $isActive={activeTab === "yourProfiles"}
        >
          Your Profiles
        </TabButton>
        <TabButton
          onClick={() => setActiveTab("sharedProfiles")}
          $isActive={activeTab === "sharedProfiles"}
        >
          Profiles Shared With You
        </TabButton>
      </NavBar>

      {/* DROP DOWN MENU */}
      <MenuContainer>
      <MenuButton onClick={() => setMenu(!menuOpen)} $isOpen={menuOpen}>
        <FaBars size={32} />
      </MenuButton>
      <DropdownMenu $isOpen={menuOpen} ref={menuRef}>
        <DropdownItem>Welcome, {userName}</DropdownItem>
        <SignOutButton />
      </DropdownMenu>

      </MenuContainer>
      {/* DROP DOWN MENU */}

      {isLoading ? (
        <LoadingMessage>Loading profiles...</LoadingMessage>
      ) : error ? (
        <ErrorMessage>{error}</ErrorMessage>
      ) : (
        <ProfileList
          profileList={profiles}
          onAddProfile={handleAddProfile}
          onRemoveProfile={handleRemoveProfile}
          userId={userId}
        />

      )}
      {userName && (
      <AnimatedHeader key={userName}>
        Welcome, {userName}
      </AnimatedHeader>
      )}
    </StyledDiv>
  );
}

const Header = styled.h2`
  font-size: 5rem;
  color: white;
`;

const AnimatedHeader = styled.h2`
  font-size: 5rem;
  color: white;
  opacity: 0;
  animation: fadeInOut 4s ease-in-out forwards;
  animation-delay: 0.5s;

  @keyframes fadeInOut {
    0% {
      opacity: 0;
      transform: translateY(-20px);
    }
    30% {
      opacity: 1;
      transform: translateY(0);
    }
    90% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateY(20px);
    }
  }
`;


const StyledImg = styled.img`
  height: 32px; 
  width: 32px;
  margin-left: 1rem;
`;

const TabButton = styled.button`
  font-family: Arial;
  font-weight: 500;
  font-size: 1.5rem;
  padding: 0.5rem;
  background: ${(props) => (props.$isActive ? "rgba(180, 14, 241, 0.8)" : "transparent")};
  transition: background 0.3s ease-in-out;
  color: white;
  margin: 0.5rem;
  cursor: pointer;
  border: none;
  border-radius: 5px;
`;

const NavBar = styled.header`
  display: flex;
  align-items: center;
  gap: 1rem;
  top: 0;
  background-color: rgb(43, 3, 51);
  width: 100%;
  height: 4rem;
  color: white;
  position: fixed;
  z-index: 10;
`;

const MenuContainer = styled.div`
  position: absolute;
  top: 0;
  right: 1rem;
`;

const MenuButton = styled.button`
  position: absolute;
  background: none;
  color: white;
  border: none;
  top: 1rem;
  right: 0;
  z-index: 20;
  transform: rotate(${props => props.$isOpen ? '90deg' : '0deg'});
  transition: transform 0.3s ease;
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 5rem;
  right: 0;
  background: rgb(10,10,10);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border-radius: 5px;
  width: 150px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;

  opacity: ${props => props.$isOpen ? 1 : 0};
  transform: translateY(${props => props.$isOpen ? '0' : '-10px'});
  pointer-events: ${props => props.$isOpen ? 'auto' : 'none'};
  transition: opacity 0.3s ease, transform 0.3s ease;
`;


const DropdownItem = styled.button`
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

const StyledDiv = styled.div`
  padding-top: 8rem;
  display: flex;
  justify-content: flex-start;
  flex-direction: column;
  align-items: center;
  min-height: calc(100vh - 8rem);
`;

const LoadingMessage = styled.div`
  font-family: arial;
  text-align: center;
  padding: 2rem;
  font-size: 1.2rem;
  color: white;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #ff4444;
  font-size: 1.2rem;
`;
