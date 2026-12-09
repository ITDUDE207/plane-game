import anvil.js
from ._anvil_designer import Form1Template
from anvil import *


class Form1(Form1Template):
  def __init__(self, **properties):
    super().__init__(**properties)
    self._game_module = None
    self._game = None
    self.add_event_handler("show", self._start_game)
    self.add_event_handler("hide", self._stop_game)

  def _start_game(self, **event_args):
    if self._game is not None:
      self._game.destroy()

    if self._game_module is None:
      self._game_module = anvil.js.import_from("./_/theme/airplane-game.js")

    self._game = self._game_module.mount(self.dom_nodes["game_canvas"])

  def _stop_game(self, **event_args):
    if self._game is not None:
      self._game.destroy()
      self._game = None
