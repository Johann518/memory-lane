'use client';
import { useState } from 'react';
import styled from 'styled-components';
import PhotoCard from './PhotoCard';

const PhotoList = ({ photos, onAddPhoto, onRemovePhoto, profileId, userId }) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [caption, setCaption] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [date, setDate] = useState('');

  // Calculate the relative spacing between photos based on date differences
  const calculateSpacing = (photos) => {
    if (photos.length < 2) return [0]; // No spacing needed for single photo

    // Convert all dates to timestamps
    const timestamps = photos.map(photo => new Date(photo.date).getTime());
    
    // Find the total time range
    const minTime = Math.min(...timestamps);
    const maxTime = Math.max(...timestamps);
    const totalTimeRange = maxTime - minTime;
    
    // Calculate relative spacing between consecutive photos
    const spacings = [];
    for (let i = 0; i < photos.length - 1; i++) {
      const timeDiff = timestamps[i] - timestamps[i + 1]; // Since photos are sorted newest first
      const relativeSpacing = (timeDiff / totalTimeRange) * 100; // Convert to percentage
      
      // Apply minimum and maximum spacing constraints
      const minSpacing = 20;
      const maxSpacing = 500;
      
      // Use linear scaling with a base spacing
      const baseSpacing = 40;
      const spacing = Math.max(minSpacing, Math.min(maxSpacing, baseSpacing + (relativeSpacing*10)));
      
      spacings.push(spacing);
    }
    spacings.push(0); // No spacing after the last photo
    return spacings;
  };

  // Handler for creating a new photo (album image)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photoFile) {
      alert("Please select a photo to upload.");
      return;
    }
    if (!date) {
      alert("Please select a date for the photo.");
      return;
    }
    
    const formData = new FormData();
    formData.append('caption', caption);
    formData.append('file', photoFile);
    formData.append('date', date);
    formData.append('profile_id', profileId);

    try {
      const res = await fetch('/api/album-images', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      const data = await res.json();
      if (data.photo) {
        // Call onAddPhoto with the correct data from the API response
        onAddPhoto(
          data.photo.caption,
          data.photo.image_path,
          data.photo.photo_id,
          data.photo.date
        );
      } else {
        console.error("No photo data in response:", data);
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
    }
    
    setIsFormVisible(false);
    setCaption('');
    setPhotoFile(null);
    setDate('');
  };

  // Handler for deleting a photo
  const handleDeletePhoto = async (photoId) => {
    
    if (!photoId) {
      console.error("Cannot delete photo: photoId is null or undefined");
      return;
    }
    
    try {
      const url = `/api/album-images/${photoId}`;
      
      const res = await fetch(url, {
        method: 'DELETE',
        credentials: 'include',
      });
      
      const text = await res.text();
    
      // If the response is empty or valid JSON, assume success.
      if (text.trim() === "" || text.trim().startsWith("{")) {
        // Remove the photo from state
        onRemovePhoto(photoId);
      } else {
        console.error("Unexpected delete response:", text);
      }
    } catch (error) {
      console.error("Error deleting photo:", error);
    }
  };

  return (
    <Container>
       {/* Toggle the photo upload form */}
       {!isFormVisible && (
        <ToggleButton onClick={() => setIsFormVisible(true)}>+</ToggleButton>
      )}
      
      {isFormVisible && (
        <Form onSubmit={handleSubmit}>
          {/* Hidden input to ensure profile_id is passed; optional if you append in code */}
          <HiddenInput type="hidden" name="profile_id" value={profileId} />
          <Input 
            type="text"
            placeholder="Caption (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
          <Input 
            type="date"
            placeholder="Date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <HiddenFileInput 
            id="photo-upload"
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files[0])}
            required
          />
          <FileUploadButton htmlFor="photo-upload">
            Browse Photo
          </FileUploadButton>
          <FormButtonContainer>
            <SubmitButton type="submit">Upload Photo</SubmitButton>
            <CancelUploadButton onClick={() => setIsFormVisible(false)}>Cancel</CancelUploadButton>
          </FormButtonContainer>
        </Form>
      )}
      <Timeline>
        <TimelineLine />
        {(() => {
          // Calculate spacing once for all photos
          const spacings = calculateSpacing(photos);
          return photos.map((photo, index) => (
            <TimelineItem 
              key={photo.photo_id || `photo-${index}`} 
              $isEven={index % 2 === 0}
              $spacing={spacings[index]}
            >
              <TimelinePoint />
              <PhotoCard
                photoId={photo.photo_id}
                photoUrl={photo.image_path}
                caption={photo.caption}
                date={photo.date}
                onRemove={handleDeletePhoto}
                $isEven={index % 2 === 0}
                originalImageUrl={photo.original_image_path}
              />
            </TimelineItem>
          ));
        })()}
      </Timeline>
    </Container>
  );
};

const Container = styled.div`
  width: 100%;
  margin-top: 2rem;
  text-align: center;
`;

const FormButtonContainer = styled.div`
  width: 80%;
  display: flex;
  justify-items: center;
  gap: 1rem;
`;

const Timeline = styled.div`
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 0;
`;

const TimelineLine = styled.div`
  content: '';
  position: absolute;
  width: 4px;
  background-color:rgb(241, 233, 236);
  top: 0;
  bottom: 0;
  left: 50%;
  margin-left: -2px;
`;

const TimelineItem = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  justify-content: ${props => props.$isEven ? 'flex-start' : 'flex-end'};
  padding-left: ${props => props.$isEven ? '0' : '50%'};
  padding-right: ${props => props.$isEven ? '50%' : '0'};
  margin-bottom: ${props => props.$spacing}px;
`;

const TimelinePoint = styled.div`
  position: absolute;
  width: 20px;
  height: 20px;
  background-color:rgb(241, 233, 236);
  border-radius: 50%;
  left: 50%;
  transform: translateX(-50%);
  top: 0;
  z-index: 1;
`;

const TimelineConnector = styled.div`
  position: absolute;
  width: 4px;
  background-color:rgb(241, 233, 236);
  left: 50%;
  transform: translateX(-50%);
  height: ${props => props.$height}px;
  top: 20px;
  z-index: 0;
`;

const ToggleButton = styled.button`
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  background-color: #333;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  width: 80%;
  border: 1px solid #ccc;
  border-radius: 4px;
  color: black;
  background-color: white;
`;

const HiddenInput = styled.input`
  display: none;
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const FileUploadButton = styled.label`
  display: inline-block;
  width: 80%;
  padding: 10px 20px;
  background-color: #888;
  border: 1px solid #ccc;
  border-radius: 5px;
  cursor: pointer;
  font-size: 14px;
  font-family: 'Akzidenz Grotesk', sans-serif;
  color: white;
`;

const SubmitButton = styled.button`
  padding: 0.75rem 1rem;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  width: 50%;
  &:hover {
    background-color: #45a049;
  }
`;
const CancelUploadButton = styled.button`
  padding: 0.75rem 1rem;
  background-color:rgb(0, 0, 0);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  width: 50%;
  &:hover {
    background-color:rgb(163, 157, 157);
  }
`;

const Card = styled.div`
  width: 200px; // Smaller fixed width for photo cards
  max-width: 200px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  background-color: white;
  margin: ${props => props.$isEven ? '0 20px 0 0' : '0 0 0 20px'};
`;

const ImageContainer = styled.div`
  width: 100%;
  
  img {
    width: 100%;
    height: 150px; // Smaller fixed height for images
    object-fit: cover;
  }
`;

export default PhotoList;
