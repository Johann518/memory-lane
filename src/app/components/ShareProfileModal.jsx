// components/ShareProfileModal.jsx
import { useState } from 'react';

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: '#fff',
  color: '#000',
  padding: '2rem',
  borderRadius: '10px',
  width: '90%',
  maxWidth: '400px',
  border: '1px solid #ccc',
  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
};

const inputStyle = {
  width: '100%',
  padding: '0.75rem',
  marginBottom: '1rem',
  border: '1px solid #ccc',
  borderRadius: '5px',
  outline: 'none',
  fontSize: '1rem',
};

const buttonContainerStyle = {
  display: 'flex',
  gap: '1rem',
  marginBottom: '1rem',
};

const buttonStyle = {
  backgroundColor: 'rgb(137, 22, 160)',
  color: '#fff',
  padding: '0.75rem 1.5rem',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  flex: 1,
  fontSize: '1rem',
};

const ShareProfileModal = ({ profileId, closeModal }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const handleShare = async () => {
    if (!email) {
      setMessage('Please enter an email address.');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/profiles/share-email?profileId=${profileId}&email=${email}`,
        { method: 'POST' }
      );
      
      const data = await response.json();
  
      if (data.error) {
        setMessage(data.error);
      } else {
        setMessage('Profile shared successfully!');
        setEmail('');
      }
    } catch (error) {
      console.error('Error sharing profile:', error);
      setMessage(`Failed to share profile: ${error.message}`);
    }
    setIsLoading(false);
  };

  return (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle}>
        <h2>Share Profile</h2>
        <p><strong>Name:</strong> {profileId}</p>
        <input
          type="email"
          placeholder="Enter email to share"
          value={email}
          onChange={handleEmailChange}
          style={inputStyle}
        />
        <div style={buttonContainerStyle}>
          <button onClick={handleShare} disabled={isLoading} style={buttonStyle}>
            {isLoading ? 'Sharing...' : 'Share'}
          </button>
          <button onClick={closeModal} style={buttonStyle}>
            Close
          </button>
        </div>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
};

export default ShareProfileModal;
