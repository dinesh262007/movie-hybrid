import pickle
import os
import gzip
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
        # Avoid loading models during setup commands like migrations, collectstatic, check, or testing
        import sys
        nopass_commands = ['migrate', 'makemigrations', 'collectstatic', 'test', 'check']
        if not any(cmd in sys.argv for cmd in nopass_commands):
            print("--- LOADING RECOMMENDATION MODELS ---")
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            
            RecommenderConfig.new_df = pickle.load(open(os.path.join(base_dir, 'movie_list.pkl'), 'rb'))
            with gzip.open(os.path.join(base_dir, 'similarity.pkl.gz'), 'rb') as f:
                RecommenderConfig.similarity = pickle.load(f)
            RecommenderConfig.pt = pickle.load(open(os.path.join(base_dir, 'pt.pkl'), 'rb'))
            RecommenderConfig.similarity_scores = pickle.load(open(os.path.join(base_dir, 'similarity_scores.pkl'), 'rb'))
            print("--- MODELS LOADED SUCCESSFULLY ---")

