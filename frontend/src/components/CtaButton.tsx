import React, { useState } from 'react';
import { Link } from 'react-router-dom';

type CtaVariant = 'electric' | 'glass' | 'navy' | 'outline' | 'gold';

interface BaseProps {
  variant?: CtaVariant;
  className?: string;
  children: React.ReactNode;
}

interface CtaLinkProps extends BaseProps {
  to: string;
  href?: never;
  onClick?: () => void;
}

interface CtaButtonElementProps extends BaseProps {
  to?: never;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: () => void;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const variantMap: Record<CtaVariant, string> = {
  electric: 'crpf-cta-electric',
  gold: 'crpf-cta-electric',
  glass: 'crpf-cta-glass',
  navy: 'crpf-cta-navy',
  outline: 'crpf-cta-outline',
};

export function CtaButton(props: CtaLinkProps | CtaButtonElementProps) {
  const { variant = 'electric', className = '', children } = props;
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const classes = `group crpf-cta-btn ${variantMap[variant]} ${className}`;

  const handleMagneticMove = (event: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = event.currentTarget;
    const bounds = el.getBoundingClientRect();
    const strength = variant === 'electric' || variant === 'gold' ? 7 : 5;
    const relX = event.clientX - bounds.left;
    const relY = event.clientY - bounds.top;
    const offsetX = (relX / bounds.width - 0.5) * strength;
    const offsetY = (relY / bounds.height - 0.5) * strength;
    el.style.translate = `${offsetX.toFixed(2)}px ${offsetY.toFixed(2)}px`;
    el.style.setProperty('--cta-x', `${relX.toFixed(1)}px`);
    el.style.setProperty('--cta-y', `${relY.toFixed(1)}px`);
    el.style.setProperty('--cta-spot', '1');
  };

  const resetMagneticPosition = (event: React.MouseEvent<HTMLElement>) => {
    const el = event.currentTarget;
    el.style.translate = '';
    el.style.setProperty('--cta-spot', '0');
  };

  const spawnRipple = (event: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [
      ...prev.slice(-2),
      { id, x: event.clientX - rect.left, y: event.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 680);
  };

  const glassOverlays = (
    <>
      <span className="crpf-cta-glaze" aria-hidden="true" />
      <span className="crpf-cta-specular" aria-hidden="true" />
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="crpf-ripple"
          style={{ left: `${r.x}px`, top: `${r.y}px` }}
        />
      ))}
    </>
  );

  if ('to' in props && props.to) {
    return (
      <Link
        to={props.to}
        data-cursor="Interact"
        onClick={(e) => {
          spawnRipple(e);
          props.onClick?.();
        }}
        onMouseMove={handleMagneticMove}
        onMouseLeave={resetMagneticPosition}
        className={classes}
      >
        {glassOverlays}
        <span className="relative z-[4] inline-flex items-center gap-2">{children}</span>
      </Link>
    );
  }

  const { type = 'button', disabled, onClick } = props as CtaButtonElementProps;
  return (
    <button
      type={type}
      disabled={disabled}
      data-cursor="Interact"
      onClick={(e) => {
        spawnRipple(e);
        onClick?.();
      }}
      onMouseMove={handleMagneticMove}
      onMouseLeave={resetMagneticPosition}
      className={`${classes} disabled:pointer-events-none disabled:opacity-60`}
    >
      {glassOverlays}
      <span className="relative z-[4] inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
