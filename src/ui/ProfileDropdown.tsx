import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserCircleIcon } from '@heroicons/react/24/outline'
import { useAuthStore } from '../store/authStore'
import { toast } from 'sonner';

export default function ProfileDropdown() {
  const { user, isLoading, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate();

  const toggleDropdown = () => {
    setIsOpen(!isOpen)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [dropdownRef])

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSignOut = async () => {
    await logout();
    toast.success('Anda telah berhasil logout.');
    setIsOpen(false);
    navigate('/');
  };

  if (isLoading) {
    return (
      <span className="flex h-11 w-11 items-center justify-center text-gray-400" aria-hidden="true">
        <UserCircleIcon className="h-6 w-6" />
      </span>
    );
  }

  return (
    <div className="profile-dropdown-container" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleDropdown}
        className="profile-icon"
        aria-label={user ? 'Menu akun' : 'Masuk'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'profile-menu' : undefined}
      >
        <UserCircleIcon aria-hidden="true" />
      </button>

      {isOpen && (
        <div id="profile-menu" className="dropdown-menu">
          {!user ? (
            <Link to="/login" onClick={() => setIsOpen(false)}>
              Login
            </Link>
          ) : (
            <>
              {user.role === 'ADMIN' ? (
                <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/profile" onClick={() => setIsOpen(false)}>
                    Akun
                  </Link>
                  <Link to="/profile/orders" onClick={() => setIsOpen(false)}>
                    Riwayat Pesanan
                  </Link>
                </>
              )}
              <button type="button" onClick={handleSignOut}>
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}