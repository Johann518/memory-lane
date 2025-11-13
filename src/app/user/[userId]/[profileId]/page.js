'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import styled from 'styled-components';
import PhotoList from '../../../components/PhotoList';
import "../../../globals.css";
import ShareProfileModal from '../../../components/ShareProfileModal';

function AlbumPage() {
  const { userId, profileId } = useParams();
  const router = useRouter();
  const [photos, setPhotos] = useState([]);
  const [profile, setProfile] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mounted, setMounted] = useState(false); // NEW -> for hydration-safe rendering

  // Ensure component is mounted on client before rendering profile name
  useEffect(() => {
    setMounted(true);
  }, []);

  /**
   * Fetches all photos for a profile.
   * @returns idk
   */
  const fetchAlbumPhotos = async () => {
    if (!profileId) {
      setError("Profile ID is not defined");
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/album-images?profile_id=${profileId}`, { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Failed to fetch photos');
      }
      const data = await res.json();
      if (data.photos) {
        // Ensure all photo IDs are numbers
        const processedPhotos = data.photos.map(photo => ({
          ...photo,
          photo_id: photo.photo_id ? Number(photo.photo_id) : null
        }));
        
        // Sort photos by date in descending order (newest first)
        const sortedPhotos = processedPhotos.sort((a, b) => {
          const dateA = a.date ? new Date(a.date).getTime() : 0;
          const dateB = b.date ? new Date(b.date).getTime() : 0;
          return dateB - dateA;
        });
        setPhotos(sortedPhotos);
      }
    } catch (error) {
      console.error('Error fetching album photos:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

    // FETCHES ALL PHOTOS FOR A PROFILE
    useEffect(() => {
      if (profileId) {
        fetchAlbumPhotos();
      }
    }, [profileId]);

  useEffect(() => {
    /**
     * Fetches the current profile's name.
     */
    async function fetchProfile() {
      try {
        const res = await fetch(`/api/profiles/${profileId}`, { credentials: 'include' });
        if (!res.ok) {
          throw new Error('Failed to fetch profile');
        }
        const data = await res.json();
        if (data.profile) {
          setProfile(data.profile);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    }
    if (profileId) {
      fetchProfile();
    }
  }, [profileId]);

  /**
   * Adds a photo to the profile timeline.
   * @param {*} caption 
   * @param {*} image 
   * @param {*} id 
   * @param {*} date 
   */
  const handleAddPhoto = async (caption, image, id, date) => {
    try {
      const newPhoto = {
        photo_id: Number(id),
        caption,
        image_path: image,
        date: date || new Date().toISOString()
      };
      
      setPhotos(prev => {
        const updatedPhotos = [...prev, newPhoto];
        return updatedPhotos;
      });

      // Immediately trigger a re-fetch to ensure we have the latest data
      console.log('Triggering re-fetch after photo addition');
      await fetchAlbumPhotos();
    } catch (error) {
      console.error('Error in handleAddPhoto:', error);
    }
  };

  /**
   * Removes a photo.
   * @param {*} id 
   */
  const handleRemovePhoto = (id) => {
    setPhotos(prev => prev.filter(photo => photo.photo_id !== id));
  };

  /**
   * Brings user back to the user home page.
   */
  const handleBackClick = () => {
    router.push(`/user/${userId}`);
  };

  /**
   * Opens share modal
   */
  const handleShareClick = () => {
    setIsModalOpen(true);
  };

  /**
   * Closes share modal
   */
  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <PageContainer>
      <HeaderBar>
        <Title>
          {mounted && (profile?.name ? `${profile.name}'s Album` : 'Loading...')}
        </Title>
        <CenteredShareButton>
          <ShareButton onClick={handleShareClick}>Share Profile</ShareButton>
        </CenteredShareButton>
        <BackButton onClick={handleBackClick}>Back</BackButton>
      </HeaderBar>
      <ContentArea>
        {isLoading ? (
          <LoadingMessage>Loading photos...</LoadingMessage>
        ) : error ? (
          <ErrorMessage>{error}</ErrorMessage>
        ) : (
          <PhotoSection>
            <PhotoList 
              photos={photos}
              onAddPhoto={handleAddPhoto}
              onRemovePhoto={handleRemovePhoto}
              profileId={profileId}
              userId={userId}
            />
          </PhotoSection>
        )}
      </ContentArea>

      {isModalOpen && <ShareProfileModal profileId={profileId} closeModal={closeModal} />}
    </PageContainer>
  );
}

// ---------------- STYLES ----------------------

const PageContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const HeaderBar = styled.div`
  background: linear-gradient(to bottom, rgb(43, 3, 51), rgb(77, 11, 91));
  padding: 1rem 2rem;
  gap: 1rem;
  display: flex;
  align-items: center;
  position: relative;
`;

const BackButton = styled.button`
  background-color:rgb(137, 22, 160);
  color: white;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }
`;

const Title = styled.h1`
  color: white;
  font-size: 2rem;
  margin: 0;
  font-family: 'AkzidenzBold', sans-serif;
  font-weight: bold;
`;

const CenteredShareButton = styled.div`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
`;

const ShareButton = styled.button`
  background-color: #66b3ff;
  color: white;
  font-size: 1rem;
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #3388cc;
  }
`;

const ContentArea = styled.div`
  flex-grow: 1;
  padding: 2rem;
`;

const PhotoSection = styled.div``;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  font-size: 1.2rem;
  color: #666;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: #ff4444;
  font-size: 1.2rem;
`;

export default AlbumPage;
