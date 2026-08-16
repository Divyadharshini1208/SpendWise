import React from 'react';

export const DEFAULT_AVATAR_SRC = '/default-avatar.svg';

/**
 * Returns true when photoURL is a real uploaded/Google photo,
 * not a placeholder or legacy cartoon avatar.
 */
export const hasCustomPhoto = (photoURL) => {
  if (!photoURL || typeof photoURL !== 'string') return false;
  const value = photoURL.trim();
  if (!value) return false;
  if (value.includes('dicebear.com')) return false;
  if (value.includes('api.dicebear')) return false;
  if (value.includes('default-avatar.svg')) return false;
  return true;
};

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-12 h-12',
  xl: 'w-24 h-24'
};

/**
 * Profile avatar: uploaded photo when available, otherwise a professional
 * default avatar image (never initials or cartoon generators).
 */
export const UserAvatar = ({
  name = 'User',
  photoURL = '',
  size = 'md',
  className = '',
  alt
}) => {
  const sizeClass = sizeClasses[size] || sizeClasses.md;
  const src = hasCustomPhoto(photoURL) ? photoURL : DEFAULT_AVATAR_SRC;

  return (
    <div className={`${sizeClass} rounded-full overflow-hidden bg-slate-100 dark:bg-zinc-800 shrink-0 ${className}`}>
      <img
        src={src}
        alt={alt || `${name} profile`}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
