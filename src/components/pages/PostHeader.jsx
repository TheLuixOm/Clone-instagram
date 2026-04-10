import React from "react";

function PostHeader({ user }) {
  const [imgSrc, setImgSrc] = React.useState(
    user && user.photoURL
      ? (user.photoURL.startsWith('http')
          ? user.photoURL
          : `/profile_images/${user.photoURL}`)
      : (user && user._id
          ? `/profile_images/${user._id}.jpg`
          : "/images/avatar1.jpg")
  );
  React.useEffect(() => {
    setImgSrc(
      user && user.photoURL
        ? (user.photoURL.startsWith('http')
            ? user.photoURL
            : `/profile_images/${user.photoURL}`)
        : (user && user._id
            ? `/profile_images/${user._id}.jpg`
            : "/images/avatar1.jpg")
    );
  }, [user]);
  return (
    <div className="postHeader">
      <img
        src={imgSrc}
        alt={user?.username || 'user'}
        onError={e => {
          if (imgSrc !== '/images/avatar1.jpg') setImgSrc('/images/avatar1.jpg');
        }}
      />
      <span>@{user?.username || 'usuario'}</span>
    </div>
  );
}

export default PostHeader;
