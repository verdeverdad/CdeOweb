import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import '../css/perfil.css';
import MostrarPublicaciones from '../components/MostrarPubliaciones';
import type { Post } from '../types';

type PublicPost = Post & { authorId: string };

interface PerfilPublicoData {
    id: string;
    userId: string;
    descripcion: string | null;
    googleMaps: string | null;
    instagram: string | null;
    facebook: string | null;
    tiktok: string | null;
    user: {
        id: string;
        nombre: string;
        localidad: string;
        fotoUrl: string | null;
        role: string;
    };
}

const rawApiUrl =
    import.meta.env.VITE_API_URL ||
    'https://cdeoweb.onrender.com';

const API_URL = rawApiUrl.trim().replace(/\/+$/, '');

const PerfilPublico: React.FC = () => {
    const { id } = useParams<{ id: string }>();

    const [perfil, setPerfil] = useState<PerfilPublicoData | null>(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [publicaciones, setPublicaciones] = useState<Post[]>([]);
    const [cargandoPublicaciones, setCargandoPublicaciones] = useState(true);
    const [errorPublicaciones, setErrorPublicaciones] = useState('');


    useEffect(() => {
        const cargarPerfil = async () => {
            if (!id) {
                setError('No se indicó el perfil.');
                setCargando(false);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/api/users/perfil-publico/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || 'No se pudo cargar el perfil.'
                    );
                }

                setPerfil(data);
            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : 'Ocurrió un error inesperado.'
                );
            } finally {
                setCargando(false);
            }
        };

        cargarPerfil();
    }, [id]);

    useEffect(() => {
        const controller = new AbortController();

        const cargarPublicaciones = async () => {
            if (!id) {
                setPublicaciones([]);
                setCargandoPublicaciones(false);
                return;
            }

            setCargandoPublicaciones(true);
            setErrorPublicaciones('');

            try {
                const response = await fetch(`${API_URL}/api/posts`, {
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error('No se pudieron cargar las publicaciones.');
                }

                const data = await response.json() as PublicPost[];
                setPublicaciones(data.filter((post) => post.authorId === id));
            } catch (error) {
                if (controller.signal.aborted) return;

                setErrorPublicaciones(
                    error instanceof Error
                        ? error.message
                        : 'Ocurrió un error inesperado al cargar las publicaciones.'
                );
            } finally {
                if (!controller.signal.aborted) {
                    setCargandoPublicaciones(false);
                }
            }
        };

        void cargarPublicaciones();

        return () => controller.abort();
    }, [id]);

    if (cargando) {
        return (
            <div className="auth-container">
                <div className="auth-card" style={{ maxWidth: '900px' }}>
                    <p style={{ textAlign: 'center' }}>Cargando perfil...</p>
                </div>
            </div>
        );
    }

    if (error || !perfil) {
        return (
            <div className="auth-container">
                <div className="auth-card" style={{ maxWidth: '900px' }}>
                    <p role="alert">{error || 'Perfil no encontrado.'}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card" style={{ maxWidth: '900px' }}>
                {perfil.user.fotoUrl && (
                    <img
                        src={perfil.user.fotoUrl}
                        alt={`Imagen de perfil de ${perfil.user.nombre}`}
                        style={{
                            display: 'block',
                            width: '112px',
                            height: '112px',
                            margin: '0 auto 1.5rem',
                            borderRadius: '50%',
                            objectFit: 'cover',
                        }}
                    />
                )}

                <h2>{perfil.user.nombre}</h2>
                <p className="auth-subtitle">
                    {perfil.user.localidad.replaceAll('_', ' ')}
                </p>

                <div
                    className="user-info"
                    style={{ marginBottom: '1.5rem', textAlign: 'left' }}
                >
                    {perfil.user.role && (
                        <p>
                            <strong>Tipo de usuario:</strong> {perfil.user.role}
                        </p>
                    )}
                </div>

                {perfil.descripcion && (
                    <section style={{ width: '100%', marginBottom: '1.5rem', marginTop: '2rem' }}>
                        <h3>Sobre nosotros</h3>
                        <p>{perfil.descripcion}</p>
                    </section>
                )}

                <section style={{ width: '100%', marginBottom: '1.5rem', marginTop: '2rem' }}>
                    <h3>Redes y contacto</h3>

                    {perfil.instagram && (
                        <p>
                            <a href={perfil.instagram} target="_blank" rel="noopener noreferrer">
                                Instagram
                            </a>
                        </p>
                    )}

                    {perfil.facebook && (
                        <p>
                            <a href={perfil.facebook} target="_blank" rel="noopener noreferrer">
                                Facebook
                            </a>
                        </p>
                    )}

                    {perfil.tiktok && (
                        <p>
                            <a href={perfil.tiktok} target="_blank" rel="noopener noreferrer">
                                TikTok
                            </a>
                        </p>
                    )}

                    {perfil.googleMaps && (
                        <p>
                            <a href={perfil.googleMaps} target="_blank" rel="noopener noreferrer">
                                Ver ubicación
                            </a>
                        </p>
                    )}
                </section>

                <section style={{ width: '100%', marginBottom: '1.5rem', marginTop: '5rem' }}>
                    <h3>Publicaciones</h3>

                    {cargandoPublicaciones ? (
                        <p style={{ textAlign: 'center' }}>Cargando publicaciones...</p>
                    ) : errorPublicaciones ? (
                        <p role="alert">{errorPublicaciones}</p>
                    ) : publicaciones.length === 0 ? (
                        <p style={{ textAlign: 'center' }}>
                            Este usuario todavía no tiene publicaciones.
                        </p>
                    ) : (
                        <MostrarPublicaciones
                            publicacionesExternas={publicaciones}
                            cargandoExternamente={cargandoPublicaciones}
                            columnas={1}
                        />
                    )}
                </section>
            </div>
        </div>
    );
};

export default PerfilPublico;
