export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  prompt: string;
  url: string;
  timestamp: number;
}

export interface ErrorMessage {
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
}

// Global augmentation for the AIStudio interface, which is expected to be the type of window.aistudio.
// The error message "Property 'aistudio' must be of type 'AIStudio'" implies that 'AIStudio'
// is an existing global type that 'window.aistudio' is already assigned to.
// Therefore, we augment the 'AIStudio' interface to add the necessary properties.
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  // Assuming 'window.aistudio' is already declared globally as 'AIStudio' by the environment,
  // we do not need to re-declare 'Window.aistudio' here.
  // Our augmentation above ensures the 'AIStudio' type includes the methods we need.
}