import "./Loader.css";

export function Loader({ loading = true, size = 80 }) {
    if (!loading) return null;

    return <span className="loader" role="img" aria-label="carregando" style={{ width: size, height: size }} />;
}
