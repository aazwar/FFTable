// Text imports (esbuild --loader:.html=text): templates arrive as strings.
declare module "*.html" {
    const content: string;
    export default content;
}
