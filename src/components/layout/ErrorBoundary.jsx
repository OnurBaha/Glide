import React from 'react';
import { AlertCircle } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-rose-100 text-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-2">Beklenmedik Bir Hata Oluştu</h1>
            <p className="text-sm text-slate-500 mb-6">
              Üzgünüz, bir şeyler ters gitti. Lütfen sayfayı yenilemeyi deneyin veya daha sonra tekrar dönün.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-brand-teal hover:bg-brand-teal/90 text-white font-semibold py-2.5 px-6 rounded-xl transition-colors w-full"
            >
              Sayfayı Yenile
            </button>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <div className="mt-6 text-left bg-slate-50 p-3 rounded-lg border border-slate-200 overflow-auto text-[10px] text-slate-600 max-h-32">
                <p className="font-semibold text-rose-500 mb-1">{this.state.error.toString()}</p>
                <p className="whitespace-pre-wrap">{this.state.errorInfo?.componentStack}</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
