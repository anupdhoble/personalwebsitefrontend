import React from 'react';
import '../styles/photography.css';
import instagramlogo from '../assets/img/instagram.png';

// Add Instagram post or reel links here to show them on this page,
// e.g. "https://www.instagram.com/p/ABC123/". Leave empty to show only the profile card.
const POSTS = [];

const embedUrl = (link) => {
    const match = link.match(/instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)/);
    return match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed` : null;
};

export default function Photography() {
    const embeds = POSTS.map(embedUrl).filter(Boolean);
    return (
        <div className="footercorrect">
            <div className="photography">
                <h1 className="titles">Photography &amp; Rides</h1>
                <p className="photography-intro">
                    When I'm not writing code, I'm out on weekend rides with my camera.
                    I share the photos and ride clips on Instagram.
                </p>
                <a className="photography-card" href="https://www.instagram.com/snapbyanup/" target="_blank" rel="noopener noreferrer">
                    <img src={instagramlogo} alt="Instagram" />
                    <div>
                        <div className="photography-handle">@snapbyanup</div>
                        <div className="photography-cta">See my latest shots on Instagram</div>
                    </div>
                </a>
                {embeds.length > 0 && (
                    <div className="photography-grid">
                        {embeds.map((src) => (
                            <iframe key={src} src={src} title="Instagram post" loading="lazy" scrolling="no" allowtransparency="true" />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
