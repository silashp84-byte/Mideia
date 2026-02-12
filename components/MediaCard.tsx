import React from 'react';
import { MediaItem } from '../types';
import Button from './Button';

interface MediaCardProps {
  item: MediaItem;
}

const MediaCard: React.FC<MediaCardProps> = ({ item }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = item.url;
    link.download = `${item.type}_${item.id}.${item.type === 'image' ? 'png' : 'mp4'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col justify-between h-full">
      <div className="relative w-full aspect-video">
        {item.type === 'image' ? (
          <img
            src={item.url}
            alt={item.prompt}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <video
            src={item.url}
            controls
            loop
            muted
            className="w-full h-full object-cover bg-black"
          >
            Your browser does not support the video tag.
          </video>
        )}
      </div>
      <div className="p-4 flex flex-col justify-between flex-grow">
        <p className="text-gray-300 text-sm mb-3 line-clamp-2">{item.prompt}</p>
        <div className="flex justify-end">
          <Button onClick={handleDownload} variant="secondary" className="text-sm">
            Download
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MediaCard;