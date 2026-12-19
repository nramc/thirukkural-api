'use client';

import { useEffect, useRef, useState } from 'react';
import type { Kural } from '@/app/domain/kurals-db';

type TamilKuralProps = {
    lines: Kural['kural'];
    maxFontSize: number;
};

const FIT_WIDTH_SCALE = 0.98;

function getFittedFontSize(container: HTMLDivElement, maxFontSize: number): number {
    const availableWidth = container.clientWidth;
    const currentFontSize = Number.parseFloat(window.getComputedStyle(container).fontSize);
    if (!availableWidth || !currentFontSize) {
        return maxFontSize;
    }

    const range = document.createRange();
    const widestLineAtMaxSize = Math.max(
        ...Array.from(container.querySelectorAll('p'), (paragraph) => {
            range.selectNodeContents(paragraph);
            return (range.getBoundingClientRect().width * maxFontSize) / currentFontSize;
        }),
    );

    return widestLineAtMaxSize > availableWidth ? (maxFontSize * availableWidth * FIT_WIDTH_SCALE) / widestLineAtMaxSize : maxFontSize;
}

export default function TamilKural({ lines, maxFontSize }: Readonly<TamilKuralProps>) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [fontSize, setFontSize] = useState(maxFontSize);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const fitText = () => {
            if (!container.isConnected) return;

            const fittedFontSize = getFittedFontSize(container, maxFontSize);
            setFontSize((current) => (Math.abs(current - fittedFontSize) < 0.05 ? current : fittedFontSize));
        };

        const resizeObserver = new ResizeObserver(fitText);
        resizeObserver.observe(container);
        fitText();
        void document.fonts.ready.then(fitText);

        return () => {
            resizeObserver.disconnect();
        };
    }, [lines, maxFontSize]);

    return (
        <div ref={containerRef} className="overflow-hidden" lang="ta" style={{ fontSize: `${fontSize}px`, lineHeight: 1.5 }}>
            <p className="whitespace-nowrap">{lines[0]}</p>
            <p className="whitespace-nowrap">{lines[1]}</p>
        </div>
    );
}
