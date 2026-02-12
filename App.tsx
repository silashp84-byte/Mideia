import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateImage, generateVideo, checkApiKeyStatus } from './services/geminiService';
import { MediaItem, ErrorMessage } from './types';
import { LOCAL_STORAGE_GALLERY_KEY } from './constants';
import Button from './components/Button';
import TextInput from './components/TextInput';
import LoadingSpinner from './components/LoadingSpinner';
import MediaCard from './components/MediaCard';
import Alert from './components/Alert';
import ApiKeySelector from './components/ApiKeySelector';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [currentMedia, setCurrentMedia] = useState<MediaItem | null>(null);
  const [galleryItems, setGalleryItems] = useState<MediaItem[]>([]);
  const [message, setMessage] = useState<ErrorMessage | null>(null);
  const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);
  const [checkingApiKey, setCheckingApiKey] = useState<boolean>(true);

  const galleryRef = useRef<HTMLDivElement>(null);

  // Check API key status on mount
  useEffect(() => {
    const checkKey = async () => {
      setCheckingApiKey(true);
      const isSelected = await checkApiKeyStatus();
      setApiKeySelected(isSelected);
      setCheckingApiKey(false);
      if (!isSelected) {
        setMessage({
          type: 'warning',
          message: 'Please select an API key to enable image and video generation.',
        });
      }
    };
    checkKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load gallery from local storage on mount
  useEffect(() => {
    const storedGallery = localStorage.getItem(LOCAL_STORAGE_GALLERY_KEY);
    if (storedGallery) {
      setGalleryItems(JSON.parse(storedGallery));
    }
  }, []);

  // Save gallery to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_GALLERY_KEY, JSON.stringify(galleryItems));
  }, [galleryItems]);

  const addMediaToGallery = useCallback((media: MediaItem) => {
    setGalleryItems((prevItems) => [media, ...prevItems]);
  }, []);

  const clearMessage = useCallback(() => {
    setMessage(null);
  }, []);

  const handleGenerate = useCallback(async (type: 'image' | 'video') => {
    if (!prompt.trim()) {
      setMessage({ type: 'warning', message: 'Please enter a prompt.' });
      return;
    }
    if (!apiKeySelected) {
      setMessage({ type: 'warning', message: 'An API key from a paid GCP project is required to generate media. Please click "Select API Key".' });
      return;
    }

    setLoading(true);
    setCurrentMedia(null);
    clearMessage();

    try {
      let url: string;
      if (type === 'image') {
        url = await generateImage(prompt);
      } else {
        url = await generateVideo(prompt);
      }

      const newMedia: MediaItem = {
        id: crypto.randomUUID(),
        type,
        prompt,
        url,
        timestamp: Date.now(),
      };
      setCurrentMedia(newMedia);
      addMediaToGallery(newMedia);
      setMessage({ type: 'success', message: `${type === 'image' ? 'Image' : 'Video'} generated successfully!` });

      // Scroll to the generated media or gallery after generation
      if (galleryRef.current) {
        galleryRef.current.scrollIntoView({ behavior: 'smooth' });
      }

    } catch (error: any) {
      console.error('Generation error:', error);
      setMessage({ type: 'error', message: error.message || `Failed to generate ${type}.` });
      if (error.message.includes('API key might be invalid or expired')) {
        setApiKeySelected(false); // Force re-selection
      }
    } finally {
      setLoading(false);
    }
  }, [prompt, apiKeySelected, addMediaToGallery, clearMessage]);

  const handleApiKeySelected = useCallback(async () => {
    setCheckingApiKey(true);
    const isSelected = await window.aistudio.hasSelectedApiKey();
    setApiKeySelected(isSelected);
    setCheckingApiKey(false);
    if (isSelected) {
      setMessage({ type: 'success', message: 'API key selected successfully! You can now generate media.' });
    } else {
      setMessage({ type: 'error', message: 'API key selection failed or was cancelled.' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white">
      <header className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
          AI Media Creator
        </h1>
        <p className="mt-3 text-lg sm:text-xl text-gray-300">
          Unleash your creativity. Generate stunning images and captivating short videos from text prompts.
        </p>
      </header>

      <main className="w-full max-w-4xl bg-gray-900 bg-opacity-70 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-8">
        {checkingApiKey ? (
          <div className="text-center p-8">
            <LoadingSpinner />
            <p className="mt-4 text-gray-400">Checking API key status...</p>
          </div>
        ) : (
          <ApiKeySelector
            apiKeySelected={apiKeySelected}
            onApiKeySelected={handleApiKeySelected}
            isLoading={checkingApiKey || loading}
          />
        )}

        <section className="input-section space-y-4">
          <TextInput
            id="prompt-input"
            label="Enter your creative prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A futuristic city at sunset with flying cars, highly detailed, vibrant colors"
            disabled={loading || !apiKeySelected}
          />
          {message && (
            <Alert message={message} onClose={clearMessage} className="mt-4" />
          )}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={() => handleGenerate('image')}
              loading={loading && currentMedia?.type === 'image'}
              disabled={loading || !apiKeySelected}
              className="flex-1"
            >
              Generate Image
            </Button>
            <Button
              onClick={() => handleGenerate('video')}
              loading={loading && currentMedia?.type === 'video'}
              disabled={loading || !apiKeySelected}
              className="flex-1"
              variant="secondary"
            >
              Generate Short Video
            </Button>
          </div>
        </section>

        {loading && <LoadingSpinner />}

        {currentMedia && (
          <section className="output-section mt-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-200">Your Latest Creation</h2>
            <div className="rounded-xl overflow-hidden shadow-xl bg-gray-800 border border-gray-700">
              {currentMedia.type === 'image' ? (
                <img src={currentMedia.url} alt={currentMedia.prompt} className="w-full h-auto object-cover" />
              ) : (
                <video src={currentMedia.url} controls loop muted autoPlay className="w-full h-auto object-cover bg-black">
                  Your browser does not support the video tag.
                </video>
              )}
              <div className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gray-700">
                <p className="text-gray-300 text-sm italic flex-1 text-center sm:text-left">{currentMedia.prompt}</p>
                <Button onClick={() => {
                  const link = document.createElement('a');
                  link.href = currentMedia.url;
                  link.download = `${currentMedia.type}_${currentMedia.id}.${currentMedia.type === 'image' ? 'png' : 'mp4'}`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }} variant="primary" className="w-full sm:w-auto">
                  Download
                </Button>
              </div>
            </div>
          </section>
        )}

        <section ref={galleryRef} className="gallery-section mt-8">
          <h2 className="text-2xl font-bold mb-4 text-gray-200">Your Gallery</h2>
          {galleryItems.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No creations yet. Start generating!</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          )}
          {galleryItems.length > 0 && (
            <div className="mt-8 text-center">
              <Button onClick={() => {
                if (window.confirm('Are you sure you want to clear your entire gallery?')) {
                  setGalleryItems([]);
                  setCurrentMedia(null);
                  setMessage({ type: 'info', message: 'Gallery cleared.' });
                }
              }} variant="danger">
                Clear Gallery
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default App;