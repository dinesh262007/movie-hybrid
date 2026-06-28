import pickle
import os
from django.apps import AppConfig

class RecommenderConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'recommender'

    # Class variables to store the loaded datasets and similarity matrices
    new_df = None
    similarity = None
    pt = None
    similarity_scores = None

    def ready(self):
        # Only load pickles if running server (prevents double loading or loading during migrations/tests)
        import sys
        if 'runserver' in sys.argv:
            print("--- LOADING RECOMMENDATION MODELS ---")
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            
            RecommenderConfig.new_df = pickle.load(open(os.path.join(base_dir, 'movie_list.pkl'), 'rb'))
            RecommenderConfig.similarity = pickle.load(open(os.path.join(base_dir, 'similarity.pkl'), 'rb'))
            RecommenderConfig.pt = pickle.load(open(os.path.join(base_dir, 'pt.pkl'), 'rb'))
            RecommenderConfig.similarity_scores = pickle.load(open(os.path.join(base_dir, 'similarity_scores.pkl'), 'rb'))
            print("--- MODELS LOADED SUCCESSFULLY ---")

