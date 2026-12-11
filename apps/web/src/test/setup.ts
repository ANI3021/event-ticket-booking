import '@testing-library/jest-dom/vitest';

// Decorative animations need a real browser, so tests use plain stand-ins.
vi.mock('@/components/reactbits/Aurora', () => ({ default: () => null }));
vi.mock('@/components/reactbits/SplitText', () => ({ default: ({ text }: { text: string }) => text }));
vi.mock('@/components/reactbits/CountUp', () => ({ default: ({ to }: { to: number }) => String(to) }));
vi.mock('@/components/reactbits/SpotlightCard', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ObserverStub);
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;
