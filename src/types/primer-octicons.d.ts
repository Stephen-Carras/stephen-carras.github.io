// @primer/octicons ships no type declarations. Only the part the site uses is typed.
declare module '@primer/octicons' {
  interface Octicon {
    toSVG(options?: { width?: number; height?: number; class?: string; 'aria-hidden'?: string; 'aria-label'?: string }): string;
  }
  const octicons: Record<string, Octicon>;
  export default octicons;
}
