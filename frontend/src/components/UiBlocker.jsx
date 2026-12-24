function UiBlocker({ isActive }) {
  return <div className={`ui-blocker ${isActive ? 'ui-blocker--on' : ''}`} />;
}

export default UiBlocker;
