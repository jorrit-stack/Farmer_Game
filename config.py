"""
Game configuration settings for Potato Harvest Game.
"""

class GameConfig:
    """Central configuration for all game settings."""
    
    # Display settings
    SCREEN_WIDTH = 800
    SCREEN_HEIGHT = 600
    FPS = 60
    WINDOW_TITLE = "Potato Harvest Game"
    
    # Gameplay settings
    PLAYER_SPEED = 5
    SNAIL_SPEED = 1
    GAME_TIMER = 60  # seconds
    
    # Scoring
    GOOD_POTATO_POINTS = 10
    ROTTEN_POTATO_PENALTY = 5
    
    # Object counts
    GOOD_POTATO_COUNT = 10
    ROTTEN_POTATO_COUNT = 5
    SNAIL_COUNT = 3
    
    # Object sizes
    PLAYER_SIZE = (80, 160)
    POTATO_SIZE = 20
    SNAIL_SIZE = 30
    ITEM_SIZE = (40, 40)
    
    # Colors
    WHITE = (255, 255, 255)
    BLACK = (0, 0, 0)
    GREEN = (0, 255, 0)
    BROWN = (165, 42, 42)
    YELLOW = (255, 255, 0)
    BLUE = (0, 0, 255)
    RED = (255, 0, 0)
    GRAY = (128, 128, 128)
    
    # Asset paths
    FARMER_NORMAL_IMAGE = 'Farmer.png'
    FARMER_EQUIPPED_IMAGE = 'Farmer_with_apron_and_StrawHat.png'