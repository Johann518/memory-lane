'use client';
import styled, { keyframes } from 'styled-components';
import { parseISO, format } from 'date-fns';
import { FaDownload } from 'react-icons/fa';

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

const PhotoCard = ({ photoId, photoUrl, caption, date, onRemove, isEven, originalImageUrl }) => {
  
  
  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    try {
      // Parse the date string using date-fns
      const dateObj = parseISO(dateString);

      if (isNaN(dateObj.getTime())) {
        console.log('Invalid date detected');
        return 'Invalid date';
      }
      
      // Format the date using date-fns
      const formatted = format(dateObj, 'MM-dd-yyyy');
      return formatted;
    } catch (error) {
      console.log('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  const handleDownload = () => {
    if (!originalImageUrl) return;
    
    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = originalImageUrl;
    link.download = `original-photo-${photoId}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card $isEven={isEven}>
      <RemoveButton onClick={() => {
        console.log("Remove button clicked with photoId:", photoId, "photoId:", photoId);
        if (photoId) {
          onRemove(photoId);
        } else {
          console.error("Cannot remove photo - photoId is null or undefined and cannot be derived");
        }
      }}>×</RemoveButton>
      {originalImageUrl && (
        <DownloadButton onClick={handleDownload}>
          <FaDownload />
        </DownloadButton>
      )}
      <ImageContainer>
        <img src={photoUrl} alt={caption || "Photo"} />
      </ImageContainer>
      <ContentContainer $isEven={isEven}>
        <Date>{formatDate(date)}</Date>
        {caption && <Caption>{caption}</Caption>}
      </ContentContainer>
    </Card>
  );
};

const Card = styled.div`
  width: 90%;
  max-width: 400px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  animation: ${fadeIn} 0.5s ease-in-out forwards;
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
    height: 200px;
    object-fit: cover;
  }
`;

const ContentContainer = styled.div`
  padding: 15px;
  display: flex;
  flex-direction: column;
  align-items: ${props => props.$isEven ? 'flex-start' : 'flex-end'};
  text-align: ${props => props.$isEven ? 'left' : 'right'};
`;

const Date = styled.p`
  margin: 0;
  font-weight: bold;
  font-size: 1rem;
  color: #400a1e;
`;

const Caption = styled.p`
  margin: 10px 0 0 0;
  font-size: 0.9rem;
  color: #333;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  font-size: 1.2rem;
  color: white;
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
`;

const DownloadButton = styled.button`
  position: absolute;
  top: 5px;
  right: 35px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  font-size: 1rem;
  color: white;
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
`;

export default PhotoCard;
