"use client";

interface BlurTextProps {
  text: string;
  className?: string;
  /** întârziere între cuvinte, în ms */
  delay?: number;
  /** durata animației unui cuvânt, în ms */
  duration?: number;
}

export function BlurText({ text, className = "", delay = 100, duration = 800 }: BlurTextProps) {
  const words = text.split(" ");

  return (
    <span key={text} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="blur-word"
          style={
            {
              "--blur-delay": `${i * delay}ms`,
              "--blur-duration": `${duration}ms`,
            } as React.CSSProperties
          }
        >
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
