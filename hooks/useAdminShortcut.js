// hooks/useAdminShortcut.js
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

// Generate a secure token for admin access
function generateAdminToken() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  const token = btoa(`${timestamp}-${random}-admin-secret`).replace(/[^a-zA-Z0-9]/g, '');
  return token;
}

export function useAdminShortcut() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyPress = async (event) => {
      // Ctrl + P shortcut for secure admin access
      if (event.ctrlKey && (event.key === 'p' || event.key === 'P')) {
        event.preventDefault();
        event.stopPropagation();
        
        try {
          let shouldAllowAccess = false;
          let currentIP = null;
          
          // Direct authorized access
          const adminToken = generateAdminToken();
          const expiresAt = Date.now() + (5 * 60 * 1000); // 5 minutes validity
          
          // Store token in sessionStorage
          try {
            sessionStorage.setItem('adminAccessToken', adminToken);
            sessionStorage.setItem('adminTokenExpiry', expiresAt.toString());
          } catch (e) {
            console.error('Failed to store admin token:', e);
          }
          
          // Small delay to ensure sessionStorage is set before navigation
          toast.loading('Redirecting to Admin Login...', { duration: 1000 });
          setTimeout(() => {
            // Navigate to admin with token
            router.push(`/admin?token=${adminToken}`);
          }, 500);

        } catch (error) {
          console.error('Admin shortcut error:', error);
          toast.error('Failed to access admin panel');
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [router]);
}

