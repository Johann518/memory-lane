'use client';
import Link from 'next/link';
import ProfileCard from "./ProfileCard";
import styled from "styled-components";
import { useState } from "react";

/** The list of profiles a user has, a component */
const ProfileList = ({ profileList, onAddProfile, onRemoveProfile, userId }) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);

  /** Handles the creation of a new profile */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !image) return alert("Please enter a name and upload an image.");

    const formData = new FormData();
    formData.append('name', name);
    formData.append('file', image); // 'file' is the name of the file input
    // We rely on the cookie for userId, so we do NOT append it here.

    try {
      const response = await fetch('/api/profiles', {
        method: 'POST',
        body: formData,
        credentials: 'include', // ensure cookies are sent
      });
      
      const result = await response.json();
      console.log("Profile created:", result);
      // Update parent state with the new profile:
      if(result.profile) {
        onAddProfile(result.profile.name, result.profile.image, result.profile.id);
      }
    } catch (error) {
      console.error('Error creating profile:', error);
    }
    
    setIsFormVisible(false);
    setName("");
    setImage(null);
  };

  /** Handles removal of a profile */
  const handleRemoveProfile = async (id) => {
    try {
      const res = await fetch(`/api/profiles/${id}`, { method: 'DELETE', credentials: 'include' });
      const text = await res.text();
      console.log("Raw response:", text);
  
      if (text.trim() === "") {
        console.log("Empty response, assuming success.");
        onRemoveProfile(id);
        return;
      }
  
      if (text.trim().startsWith("<")) {
        console.error("Received HTML response instead of JSON:", text);
        return;
      }
  
      const data = JSON.parse(text);
      console.log("Parsed response:", data);
      onRemoveProfile(id);
    } catch (error) {
      console.error('Error deleting profile:', error);
    }
  };
  
  return (
    <ProfileGrid>
      {profileList.map((profile) => (
        <Link 
          key={profile.id} 
          href={`/user/${userId}/${profile.id}`}
        >
          <ProfileCard
            profileId={profile.id}
            profileName={profile.name}
            profileImage={profile.image}
            onRemove={handleRemoveProfile}
          />
        </Link>
      ))}
  
      {/* Plus Button (Hidden when Form is Open) */}
      {!isFormVisible && (
        <AddProfileButton onClick={() => setIsFormVisible(true)}>+</AddProfileButton>
      )}
  
      {/* Profile Creation Form (Styled like a Profile Card) */}
      {isFormVisible && (
        <ProfileFormCard onSubmit={handleSubmit}>
          <StyledInput
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          {/* Custom File Input */}
          <HiddenFileInput
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            required
          />
          <FileUploadButton htmlFor="file-upload">
            Browse your files
          </FileUploadButton>
          <ButtonsContainer>
            <AddProfileSubmitButton type="submit">Create</AddProfileSubmitButton>
            <AddProfileCancelButton type="button" onClick={() => setIsFormVisible(false)}>Cancel</AddProfileCancelButton>
          </ButtonsContainer>
        </ProfileFormCard>
      )}
    </ProfileGrid>
  );
};

const ProfileGrid = styled.div`
  margin: 0 auto;
  width: 70%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  gap: 0.8rem;
  flex-wrap: wrap;
`;

const ButtonsContainer = styled.div`
  width: 80%;
  display: flex;
  gap: 0.5rem;
`;

const StyledInput = styled.input`
  width: 80%;
  height: 2.5rem;
  text-align: center;
  font-size: 0.75rem;
  border: none;
  border-radius: 5px;
  outline: none;
  font-family: 'Akzidenz Grotesk', sans-serif;
  &:focus::placeholder {
    color: transparent;
  }
`;

const FileUploadButton = styled.label`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80%;
  height: 2.5rem;
  background-color: #888;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 0.75rem;
  color: white;
`;

const AddProfileSubmitButton = styled.button`
  width: 7rem;
  height: 2.5rem;
  font-size: 0.75rem;
  border: none;
  border-radius: 5px;
  background-color: #4caf50;
  color: white;
  cursor: pointer;
  transition: 0.3s;
  &:hover {
    background-color: rgb(165, 213, 168);
  }
`;

const AddProfileCancelButton = styled.button`
  width: 7rem;
  height: 2.5rem;
  font-size: 0.75rem;
  border: none;
  border-radius: 5px;
  background-color: rgb(130, 35, 185);
  color: white;
  cursor: pointer;
  transition: 0.3s;
  &:hover {
    background-color: rgb(214, 158, 234);
  }
`;
const HiddenFileInput = styled.input`
  width: 80%;
  display: none;

`;

const AddProfileButton = styled.button`
  width: 250px;
  height: 300px;
  border-radius: 10%;
  font-size: 150px;
  font-weight: bold;
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color:  rgb(43, 3, 51, 0);
  cursor: pointer;
  transition: 0.3s ease-in-out;
  &:hover {
    transform: scale(1.2);
    background-color: #45a049;
    margin: 0 30px;
  }
`;

const ProfileFormCard = styled.form`
  flex: 0 1 250px;
  gap: 0.5rem;
  max-width: 250px;
  min-height: 300px;
  border-radius: 2rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: black;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: opacity 0.3s ease-in-out, transform 0.3s ease-in-out;
  opacity: 0;
  animation: fadeIn 0.3s forwards;

  
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }
`;

export default ProfileList;
