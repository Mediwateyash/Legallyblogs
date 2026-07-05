import React, { useRef, useState } from 'react';

const TermsBox = ({ onAccept }) => {
    const [scrolledToBottom, setScrolledToBottom] = useState(false);
    const [checked, setChecked] = useState(false);
    const contentRef = useRef(null);

    const handleScroll = () => {
        const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
        if (scrollTop + clientHeight >= scrollHeight - 5) { // 5px tolerance
            setScrolledToBottom(true);
        }
    };

    const handleCheckboxChange = (e) => {
        const isChecked = e.target.checked;
        setChecked(isChecked);
        onAccept(isChecked && scrolledToBottom);
    };

    // Re-check acceptance if scroll status changes while checked
    React.useEffect(() => {
        if (checked) {
            onAccept(scrolledToBottom);
        }
    }, [scrolledToBottom]);

    return (
        <div className="terms-section" style={{ marginTop: '1rem' }}>
            <div className="terms-checkbox" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', cursor: 'pointer' }}>
                <input
                    type="checkbox"
                    id="termsCheck"
                    checked={checked}
                    onChange={handleCheckboxChange}
                    style={{ cursor: 'pointer' }}
                />
                <label htmlFor="termsCheck" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>I agree to the Terms and Conditions</label>
            </div>

            {checked && (
                <div
                    ref={contentRef}
                    onScroll={handleScroll}
                    className="terms-content"
                    style={{
                        height: '100px',
                        overflowY: 'scroll',
                        border: '1px solid #ddd',
                        padding: '0.5rem',
                        fontSize: '0.8rem',
                        backgroundColor: '#f9f9f9',
                        marginBottom: '1rem',
                        borderRadius: '4px'
                    }}
                >
                    <p><strong>Terms and Conditions</strong></p>
                    <p>Welcome to LegalEagle Law Forum. By putting into use of this website, you agree to these terms.</p>
                    <p>1. <strong>User Conduct:</strong> You agree to behave responsibly and professionally.</p>
                    <p>2. <strong>Content:</strong> You own the content you post, but grant us a license to display it.</p>
                    <p>3. <strong>Privacy:</strong> We respect your privacy as per our Privacy Policy.</p>
                    <p>4. <strong>Termination:</strong> We may terminate your account for violations.</p>
                    <p>5. <strong>Liability:</strong> We are not liable for user-generated content.</p>
                    <p>6. <strong>Updates:</strong> We may update these terms at any time.</p>
                    <p>7. <strong>Governing Law:</strong> These terms are governed by the laws of India.</p>
                    <p>8. <strong>Contact:</strong> Contact us for any legal queries.</p>
                    <p>Please scroll to the end to accept these terms.</p>
                    <p>End of Terms.</p>
                </div>
            )}
            {!scrolledToBottom && checked && <small style={{ color: 'red', fontSize: '0.7rem' }}>* Please scroll to the bottom of the terms.</small>}
        </div>
    );
};

export default TermsBox;
