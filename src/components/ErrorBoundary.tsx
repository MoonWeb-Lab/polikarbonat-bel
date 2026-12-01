import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8F5] px-4 text-center">
          <h1 className="font-display text-2xl font-bold text-[#111813]">
            Не удалось отобразить страницу
          </h1>
          <p className="mt-2 text-sm text-[#435247]">
            Обновите страницу или свяжитесь с нами по телефону +375 (29) 846-65-65.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 cursor-pointer rounded-xl bg-[#1F6E3D] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Обновить страницу
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
