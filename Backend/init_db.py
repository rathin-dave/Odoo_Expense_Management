from models import Base, engine, User
from sqlalchemy.orm import sessionmaker
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_db():
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created successfully!")
    
    # Create a session
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    # Check if admin user exists
    admin_exists = db.query(User).filter(User.email == "admin@example.com").first()
    
    if not admin_exists:
        logger.info("Creating admin user...")
        admin_user = User(
            name="Admin User",
            email="admin@example.com",
            role="admin",
            password="admin123",  # We'll hash it later
            country="Global",
            currency="USD",
            isactive=True,
            isdelete=False
        )
        db.add(admin_user)
        db.commit()
        logger.info("Admin user created successfully!")
    else:
        logger.info("Admin user already exists.")
    
    db.close()

if __name__ == "__main__":
    init_db()