'use client'
import styled, { keyframes } from "styled-components";
import { FaEdit } from "react-icons/fa";


const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeOut = keyframes`
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-10px);
  }
`;


const ProfileCard = ({ profileId, profileName, profileImage, onRemove }) => {
  return (
    <Card>
      <RemoveButton onClick={() => {
        console.log("Remove clicked for profileId:", profileId);
        onRemove(profileId);
      }}></RemoveButton>
      <EditIcon/>
      <img src={profileImage} alt={profileName} />
      <p>{profileName}</p>
    </Card>
  );
};

const EditIcon = styled(FaEdit)`
  position: absolute;
  width: 20px;
  height: 20px;
  top: 10px;
  right: 10px;
  color: white;
  padding: 5px;
  cursor: pointer;
  background: rgb(0,0,0,0.5);
  border-radius: 15%;
  z-index: 10;
`;

const Card = styled.div`
  flex: 0 1 250px;
  min-width: 250px;
  max-width: 350px;
  min-height: 22rem;
  border-radius: 2rem;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: -2rem;
  opacity: 0;
  animation: ${fadeIn} 0.5s ease-in-out forwards;
  
  img {
    border-radius: 2rem;
    position: absolute;
    width: 100%;
    height: 300px;
    object-fit: cover;
  }
  
  p {
    margin-top: 19rem;
    text-align: center;
    font-size: clamp(1rem, 2vw, 1.5rem);
    font-weight: bold;
    color: white;
  }
`;

const RemoveButton = styled.button`
  position: absolute;
  top: -6px;
  right: -6px;
  width: 60px;
  background: transparent;
  height: 60px;
  border: none;
  text-align: center;
  font-size: 1.5rem;
  color: red;
  cursor: pointer;
  z-index: 20;
`;

export default ProfileCard;