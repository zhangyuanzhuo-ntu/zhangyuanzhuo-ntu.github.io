window.CAPE = {
  "brand": "CAPE",
  "subtitle": "DiffLocomotion",
  "title": "CAPE-DiffLoco: When Does Predicting Foot Contact Help Blind Quadruped Control?",
  "authors": "Yuanzhuo Zhang, Noel Quah, Li King Ho Holden",
  "code": "https://github.com/zhangyuanzhuo-ntu/CAPE-DiffLoco",
  "paper": "CAPE-DiffLoco.pdf",
  "hero": {
    "type": "video",
    "src": "media/intro.mp4",
    "poster": "media/intro.jpg",
    "caption": "Gait visualization"
  },
  "sections": [
    {
      "id": "overview",
      "title": "Research question",
      "text": "A foot can carry weight when a command is issued and be in the air by the time the motor responds. Which foot should the controller trust? We compared a current estimate with a forecast in a four-contact model, then varied the delay without changing the feedback law.\n\nWith 50 ms of delay, the forecast reduced forward tracking error by 3.70%. With immediate execution, the current estimate worked better. The Go1 clips below show the terrain that motivated the study. All numerical comparisons come from the controlled model.",
      "media": [
        {
          "type": "video",
          "src": "media/full.mp4",
          "poster": "media/grass.jpg",
          "label": "Project video",
          "caption": "Project archive · Field footage from the Go1. The graphs in the original film belong to the earlier project presentation. The timing study below has a separate set of logs."
        }
      ]
    },
    {
      "id": "method",
      "title": "Inside CAPE",
      "text": "Contact-Aware Predictive Embedding (CAPE) takes ten observations at 100 Hz. For each foot it estimates contact, load and slip risk now and forecasts those same quantities up to 50 ms ahead. A learned projection compresses the 72 values into 16 numbers. The actor combines them with the current observation to request twelve joint offsets.\n\nDuring training, a second path uses the 10 ms estimate to weight each foot’s contribution to the next state. The actor sees every horizon. The one-step model uses only the next one.",
      "media": [
        {
          "type": "image",
          "src": "media/architecture.svg",
          "label": "Joint policy",
          "caption": "Reference design · The upper path runs at inference. The lower path supplies the training labels and approximate derivatives. VJP denotes a vector–Jacobian product."
        }
      ]
    },
    {
      "id": "delay",
      "title": "Timing and delay",
      "text": "Choose how long the command takes to arrive. The comparison uses the same twelve six-second trajectories for each of five paired training seeds. The forecast always looks 50 ms ahead, even when the selected delay is shorter.",
      "media": [
        {
          "type": "image",
          "src": "media/delay.svg",
          "label": "Horizon sweep",
          "caption": "Left · The fixed forecast loses at short delays. Right · Each row changes only the selected output of one frozen network. Blue cells indicate lower forward error than the present head."
        }
      ]
    },
    {
      "id": "tracking",
      "title": "Command tracking",
      "text": "Six one-second commands test acceleration, braking and turns. We score each step for following forward speed and yaw rate, with a small cost for force. The predictor learns from contact labels. The same feedback law controls every run.",
      "media": [
        {
          "type": "image",
          "src": "media/tracking.svg",
          "label": "Velocity & yaw",
          "caption": "50 ms delay · Raw six-second trace, seed 0, episode 0. The dashed line is the command. Preview knows the traction at execution and provides an ideal-information comparison."
        },
        {
          "type": "image",
          "src": "media/learning.svg",
          "label": "Reward & error",
          "caption": "Every 40 updates · The lines show the mean across five seeds and the bands show one standard deviation. Sampled windows include repeated draws. These curves measure a supervised predictor inside a control loop."
        }
      ]
    },
    {
      "id": "changes",
      "title": "Contact changes",
      "text": "Repeating the current contact bit is correct 95.68% of the time at 10 ms, yet it never predicts a switch. We therefore count changes separately. At 50 ms, forecast change F1 falls from 0.899 in regular windows to 0.484 around imposed gaps.",
      "media": [
        {
          "type": "image",
          "src": "media/transitions.svg",
          "label": "Contact accuracy",
          "caption": "Contact accuracy counts every tick. Change F1 asks whether the contact bit will differ at the selected horizon. Sudden gaps have no advance cue in the generator."
        },
        {
          "type": "image",
          "src": "media/warnings.svg",
          "label": "Warning time",
          "caption": "The reference foot signal is generated. An alarm 50 ms before a switch leaves no spare time when transmission and actuation also take 50 ms. A miss means that no alarm occurred within five ticks."
        }
      ]
    },
    {
      "id": "gradient",
      "title": "Gradient check",
      "text": "A simulator can supply the correct next state even when the approximate derivative points in the wrong direction. In 256 local tests we kept the forward value fixed and changed which feet carried force. Swapping the supporting pair moved the gradient cosine from 1 to 0.",
      "media": [
        {
          "type": "image",
          "src": "media/gradient.svg",
          "label": "Finite differences",
          "caption": "Local PD and rigid-body model · With the correct feet, the 0.9 gradient multiplier accounts for the 0.10 relative error. The reference uses finite differences of the same local equations."
        }
      ]
    },
    {
      "id": "timing",
      "title": "Foot contact",
      "text": "When a foot bears weight, the robot can push against the ground. During swing, the same foot has to clear the next obstacle. In this illustration, diagonal pairs alternate between these two phases.",
      "media": [
        {
          "type": "video",
          "src": "media/intro.mp4",
          "poster": "media/intro.jpg",
          "label": "Illustrative trot cycle",
          "caption": "The orange marks indicate ground contact in a scripted gait. The animation and timing bars illustrate a trot and do not show measured policy outputs."
        }
      ]
    },
    {
      "id": "demos",
      "title": "Field demonstrations",
      "text": "Each surface poses a different problem for foot placement. Select a terrain to see how the Go1 moves through it.",
      "media": [
        {
          "label": "Tall grass",
          "type": "video",
          "src": "media/grass.mp4",
          "poster": "media/grass.jpg",
          "caption": "Grass obscures the surface. Watch the feet disappear into vegetation as the robot advances."
        },
        {
          "label": "Outdoor steps",
          "type": "video",
          "src": "media/outdoor-stairs.mp4",
          "poster": "media/outdoor-stairs.jpg",
          "caption": "The front feet reach the next step while the hind legs support the body on the lower tread."
        },
        {
          "label": "Indoor stairs",
          "type": "video",
          "src": "media/indoor-stairs.mp4",
          "poster": "media/indoor-stairs.jpg",
          "caption": "On a regular staircase, each swinging foot must clear the sharp edge of the next tread."
        },
        {
          "label": "Paved incline",
          "type": "video",
          "src": "media/slope.mp4",
          "poster": "media/slope.jpg",
          "caption": "The robot leans into a continuous incline. Unlike a stair, the surface offers no level tread."
        }
      ]
    },
    {
      "id": "failures",
      "title": "Failure cases",
      "text": "In these three field trials, Go1 slides backward, rolls forward or falls sideways. Select a clip to compare the robot’s footing just before it loses balance.",
      "media": [
        {
          "label": "Stair slip",
          "type": "video",
          "src": "media/failures/stair-slip.mp4",
          "poster": "media/failures/stair-slip.jpg",
          "caption": "The front feet reach the higher steps, but the hind feet slip back toward the yellow strip on the landing."
        },
        {
          "label": "Grass rollover",
          "type": "video",
          "src": "media/failures/grass-rollover.mp4",
          "poster": "media/failures/grass-rollover.jpg",
          "caption": "Go1 pitches forward and rolls onto its back in tall grass. The clip includes a half-speed replay."
        },
        {
          "label": "Sideways fall",
          "type": "video",
          "src": "media/failures/stair-fall.mp4",
          "poster": "media/failures/stair-fall.jpg",
          "caption": "As Go1 climbs the metal stairs, its body tilts to the right and it falls against the wall."
        }
      ]
    },
    {
      "id": "code",
      "title": "Code and reproducibility",
      "text": "Run the two-state benchmark from the archived logs or rerun training with seeds 0–4. The repository includes the contact predictor, 12-joint policy, task adapter and test fixture. The timing simulator models speed and yaw under delayed forces. It cannot measure falls, stair completion or physical motor latency.",
      "media": []
    }
  ],
  "citation": "@misc{zhang_cape_diffloco,\n  title = {{CAPE-DiffLoco}: When Does Predicting Foot Contact Help Blind Quadruped Control?},\n  author = {Zhang, Yuanzhuo and Quah, Noel and Li, King Ho Holden},\n  url = {https://github.com/zhangyuanzhuo-ntu/CAPE-DiffLoco}\n}",
  "timingData": {
    "0": {
      "Current": {
        "vx": 0.112125107667,
        "yaw": 0.1618074445,
        "reward": 1.425108443333
      },
      "Forecast": {
        "vx": 0.1206571645,
        "yaw": 0.1731763185,
        "reward": 1.413434546667
      },
      "Preview": {
        "vx": 0.111901275,
        "yaw": 0.1615930925,
        "reward": 1.425445491667
      }
    },
    "10": {
      "Current": {
        "vx": 0.118511345667,
        "yaw": 0.171675450167,
        "reward": 1.419587516667
      },
      "Forecast": {
        "vx": 0.123198150333,
        "yaw": 0.177903906167,
        "reward": 1.41280084
      },
      "Preview": {
        "vx": 0.117596111667,
        "yaw": 0.170424144167,
        "reward": 1.420867016667
      }
    },
    "30": {
      "Current": {
        "vx": 0.132084145167,
        "yaw": 0.192455135333,
        "reward": 1.406040591667
      },
      "Forecast": {
        "vx": 0.130983237667,
        "yaw": 0.191068192833,
        "reward": 1.407485556667
      },
      "Preview": {
        "vx": 0.129020455,
        "yaw": 0.188195915,
        "reward": 1.410708275
      }
    },
    "50": {
      "Current": {
        "vx": 0.147103788,
        "yaw": 0.214713263833,
        "reward": 1.387687765
      },
      "Forecast": {
        "vx": 0.141662989667,
        "yaw": 0.207497729833,
        "reward": 1.396671555
      },
      "Preview": {
        "vx": 0.140688358333,
        "yaw": 0.206023979167,
        "reward": 1.398324575
      }
    },
    "80": {
      "Current": {
        "vx": 0.173008379333,
        "yaw": 0.250969667833,
        "reward": 1.348820285
      },
      "Forecast": {
        "vx": 0.163089456833,
        "yaw": 0.239147239167,
        "reward": 1.36630128
      },
      "Preview": {
        "vx": 0.16007051,
        "yaw": 0.23521613,
        "reward": 1.371447791667
      }
    }
  }
};
