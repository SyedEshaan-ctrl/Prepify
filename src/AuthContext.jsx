import React, { createContext, useContext, useState, useEffect } from 'react';
import { useGoogleLogin, googleLogout } from '@react-oauth/google';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);

  // Load from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('google_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        // Fetch user info from Google
        const response = await fetch(
          `https://www.googleapis.com/oauth2/v3/userinfo`,
          { headers: { Authorization: `Bearer ${tokenResponse.access_token}` } }
        );
        const userInfo = await response.json();
        
        // Save to state and local storage
        setCurrentUser(userInfo);
        localStorage.setItem('google_user', JSON.stringify(userInfo));
      } catch (err) {
        console.error("Failed to fetch user info", err);
      }
    },
    onError: (errorResponse) => console.log(errorResponse),
  });

  const logout = () => {
    googleLogout();
    setCurrentUser(null);
    localStorage.removeItem('google_user');
  };

  const value = {
    currentUser,
    loginWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

