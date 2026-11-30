import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../css/boton-flotante.css';

export default function BotonFlotante() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [ocultarPorFooter, setOcultarPorFooter] = useState(false);

  const rutasOcultas = ['/crearPost'];

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setOcultarPorFooter(entry.isIntersecting);
      },
      {
        root: null,
        threshold: 0,
        rootMargin: '0px 0px -80px 0px',
      }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  if (ocultarPorFooter || rutasOcultas.includes(pathname)) return null;

  return (
    <button
      type="button"
      className="boton-flotante"
      onClick={() => navigate('/crearPost')}
      aria-label="Crear una publicación"
      title="Crear una publicación"
    >
      Crear publicación
    </button>
  );
}