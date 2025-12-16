import { Toaster } from 'react-hot-toast';

export const ToastProvider = () => {
    return (
        <Toaster
            position="top-center"
            toastOptions={{
                style: {
                    background: '#14141A',
                    color: '#fff',
                    border: '1px solid #333',
                },
                success: {
                    iconTheme: {
                        primary: '#C9A24D',
                        secondary: '#000',
                    },
                },
            }}
        />
    );
};
