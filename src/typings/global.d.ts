declare global {
  var toast: {
    show: (options: {
      data: {
        message: string;
        type: 'success' | 'error';
      };
    }) => void;
    hide: () => void;
    hideAll: () => void;
    update: (id: string, options: any) => void;
  };
}

export {};
