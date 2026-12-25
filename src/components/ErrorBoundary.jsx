import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Keep log minimal and never send private data anywhere
    console.error('Nalam AI UI error:', error);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6 text-center text-gray-900">
          <div className="max-w-sm rounded-2xl border border-amber-300 bg-white p-6 shadow-sm">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
            <h1 className="mt-3 text-lg font-extrabold text-[#0F5C5C]">
              Something went wrong
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              ஏதோ தவறு நடந்துவிட்டது. தயவுசெய்து மீண்டும் ஏற்றவும்.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F5C5C] px-4 py-2 text-sm font-bold text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reload / மீண்டும் ஏற்று</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
