"""
Admin Module (C7) for the AI-Driven Fake News Detection System.

Provides a Flask Blueprint with session-based authentication for the
administrative interface.  Routes handle login, logout, and a dashboard view
protected by the ``login_required`` decorator.
"""

import functools
import logging

import bcrypt
from flask import (
    Blueprint,
    flash,
    redirect,
    render_template,
    request,
    session,
    url_for,
)

from config import ADMIN_USERNAME, ADMIN_PASSWORD_HASH

logger = logging.getLogger(__name__)

admin_bp = Blueprint('admin', __name__, url_prefix='/admin')


# ─── Auth decorator ──────────────────────────────────────────────────────────

def login_required(view_func):
    """Decorator that restricts access to authenticated admin users.

    Redirects unauthenticated requests to the admin login page and flashes a
    warning message.
    """

    @functools.wraps(view_func)
    def wrapped(*args, **kwargs):
        if not session.get('admin_logged_in'):
            flash('Please log in to access the admin panel.', 'warning')
            return redirect(url_for('admin.login'))
        return view_func(*args, **kwargs)

    return wrapped


# ─── Routes ──────────────────────────────────────────────────────────────────

@admin_bp.route('/login', methods=['GET', 'POST'])
def login():
    """Admin login page.

    GET  – Renders the login form.
    POST – Validates credentials against the stored bcrypt hash and, on
           success, sets the session flag and redirects to the dashboard.
    """
    if request.method == 'GET':
        return render_template('admin_login.html')

    username = request.form.get('username', '').strip()
    password = request.form.get('password', '').strip()

    if not username or not password:
        flash('Username and password are required.', 'danger')
        return render_template('admin_login.html'), 400

    if username != ADMIN_USERNAME:
        logger.warning("Failed login attempt for username '%s'.", username)
        flash('Invalid credentials.', 'danger')
        return render_template('admin_login.html'), 401

    # Verify password against bcrypt hash
    if bcrypt.checkpw(password.encode('utf-8'), ADMIN_PASSWORD_HASH.encode('utf-8')):
        session['admin_logged_in'] = True
        session['admin_username'] = username
        logger.info("Admin '%s' logged in successfully.", username)
        flash('Welcome back, admin!', 'success')
        return redirect(url_for('admin.dashboard'))

    logger.warning("Failed login attempt for username '%s' (bad password).", username)
    flash('Invalid credentials.', 'danger')
    return render_template('admin_login.html'), 401


@admin_bp.route('/dashboard')
@login_required
def dashboard():
    """Admin dashboard (protected).

    Renders the dashboard template showing model metrics and training controls.
    """
    return render_template('admin_dashboard.html')


@admin_bp.route('/logout')
def logout():
    """Log the current admin out and redirect to the login page."""
    username = session.pop('admin_username', 'unknown')
    session.pop('admin_logged_in', None)
    session.clear()
    logger.info("Admin '%s' logged out.", username)
    flash('You have been logged out.', 'info')
    return redirect(url_for('admin.login'))
