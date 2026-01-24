
import './Header.css';

const Header = () => {
  return (
    <header className="app-header">
      <div className="logo">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="currentColor" />
          <path d="M12 6C9.24 6 7 8.24 7 11C7 12.76 7.85 14.33 9.2 15.24V18H10.8V15.24C11.16 15.4 11.57 15.5 12 15.5C12.43 15.5 12.84 15.4 13.2 15.24V18H14.8V15.24C16.15 14.33 17 12.76 17 11C17 8.24 14.76 6 12 6ZM12 13.5C10.62 13.5 9.5 12.38 9.5 11C9.5 9.62 10.62 8.5 12 8.5C13.38 8.5 14.5 9.62 14.5 11C14.5 12.38 13.38 13.5 12 13.5Z" fill="currentColor" />
        </svg>
        <h1>Sign Avatar AI</h1>
      </div>
    </header>
  );
};

export default Header;