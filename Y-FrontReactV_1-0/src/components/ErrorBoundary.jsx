import React from 'react';
import Error500 from './500';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    // eslint-disable-next-line no-unused-vars
    static getDerivedStateFromError(_error) {
        return { hasError: true };
    }

    componentDidCatch(error, info) {
        console.error("Error capturado por ErrorBoundary:", error, info);
    }

    render() {
        if (this.state.hasError) {
            return <Error500 />;
        }

        return this.props.children;
    }
}