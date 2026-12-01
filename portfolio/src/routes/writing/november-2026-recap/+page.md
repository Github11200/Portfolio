---
layout: mds
title: 'November 2026 Recap'
date: '2026-12-01'
image: '/november-2026-recap/thumbnail.png'
---

<script>
  import Link from "$lib/components/ui/Link.svelte"
</script>

TL;DR of the month:

- Finished a book on GPU Programming with C++
- Wrote an inference pipeline from scratch for <Link href="https://arxiv.org/html/2405.00250v1" text="SemVecNet" />
- Created 3 PRs for <Link href="https://www.watonomous.ca/" text="WATonomous" /> with code for fine tuning, the inference pipeline, and integration into the car’s repo
- Shipped <Link href="https://waylink26.vercel.app/" text="Waylink" />, google maps for your LinkedIn/Instagram connections
- Created a <Link href="https://github.com/Github11200/convex-cpp" text="C++ SDK for Convex" /> because we needed to get data from Convex on an ESP32

## GPU Programming with C++

<figure>
  <img src="/november-2026-recap/image-1.png" alt="" />
</figure>

At WATonomous (design team for self-driving cars), we were using an algorithm called <Link href="https://github.com/WATonomous/wato-cuda-bevfusion" text="BevFusion" /> for creating bounding boxes around objects the car detects and to create a 2D Bird’s Eye View (BEV) of everything around the car. All the inference for BevFusion was done using CUDA and I had to add some code to output the segmentation map (a 2D map representing what is a sidewalk, road, etc.) along with the bounding boxes.

That’s why I decided to pick up the book shown above and I ended up loving it. Having to think about how to change an algorithm to parallelize the processing of data, copying it to and from the GPU efficiently, and using streams to copy data while processing it at the same time was quite fascinating.

All this knowledge also ended up coming in really useful for the next section as well.

## Custom Inference Pipeline for SemVecNet

At WATonomous, we also needed a way for the car to know where all the lanes around it are so it can stay within a lane or switch lanes if necessary. In order to do this, we chose to use <Link href="https://arxiv.org/html/2405.00250v1" text="SemVecNet" /> which takes in Lidar and camera data and outputs polylines as shown below:

<figure>
  <img src="/november-2026-recap/image-2.png" alt="SemVecNet takes lidar and camera data as input on the left and outputs the polylines on the right" />
  <figcaption>SemVecNet takes lidar and camera data as input on the left and outputs the polylines on the right</figcaption>
</figure>

However, the issue is that SemVecNet’s repository only provided Python code for running the inference which would be too slow to run in real-time on the car. This is where my knowledge on CUDA and GPU programming came in handy because our car runs a Nvidia 4090 in the back, so we could make use of that compute when running the models.

This led me to creating the <Link href="https://github.com/WATonomous/wato-SemVecNet/pull/1" text="following PR" /> that essentially translated the entire Python inference pipeline to run using C++ and CUDA and make the most use of the compute available. The output of SemVecNet is shown below:

<figure>
  <img src="/november-2026-recap/image-3.png" alt="Left to Right: Semantic map, polylines, profiling" />
  <figcaption>Left to Right: Semantic map, polylines, profiling</figcaption>
</figure>

In the image above, the semantic map (shown on the left) has 4 colors which represent the road, dividers, pedestrian crossings, and sidewalks. This map is generated using both the Lidar point cloud along with 8 camera feeds. It’s then fed into <Link href="https://arxiv.org/abs/2308.05736" text="MapTRV2" /> which is a model that generates the polylines shown in the middle. Each line represents things like the center of the lane, boundaries, and pedestrian crossings. Finally, on the right is the profiling code I ran. It shows that the entire pipeline takes 250 milliseconds to run on my laptop, but on the Nvidia 4090 in the car it only ended up taking 100 milliseconds.

I’ll be releasing another article that goes more in-depth about the process of developing the inference pipeline soon!

## 3 Pull Requests for WATonomous

The section above discussed one of the pull requests I submitted. However, I also created the following two PRs:

- <Link href="https://github.com/WATonomous/wato-SemVecNet/pull/2" text="Fine tuning code" />
- <Link href="https://github.com/WATonomous/wato_monorepo/pull/627" text="Monorepo Integration" />

The first PR contains all the fine tuning code we used to tune the MapTRV2 model (which generates the polylines) using the data we’ve collected on our car driving around the University of Waterloo. The PR contains code for generating a dataset, which consists of the semantic maps along with the ground truth polylines, and then actually tuning the model using that data on a remote server.

The second PR was to integrate the inference code I wrote in the previous section into the actual monorepo as a ROS2 node. That way it can pull the Lidar and camera data from other ROS nodes, sync it, run it through SemVecNet, get the polylines, and pair them to output <Link href="https://github.com/fzi-forschungszentrum-informatik/Lanelet2" text="Lanelet2 messages" />.

## WayLink

This was just a fun project I worked on the side for being able to visualize all your connections on LinkedIn and Instagram and then be able to find a route from one node to another, similar to Google Maps.

<figure>
  <img src="/november-2026-recap/image-4.png" alt="Demo of WayLink with example data" />
  <figcaption>Demo of WayLink with example data</figcaption>
</figure>

In the image above you can see that the user was able to find a route from Alex Rivera to Lena Clark on Instagram based on every person’s followers. You can try out the app here:

<Link href="https://waylink26.vercel.app/" text="Waylink — A map of the people you know" />

## C++ SDK for Convex

At the University of Waterloo we have to take a course called ECE 198 which is a project studio. For this course, we’re given a problem, and have to build some hardware project that solves it. This year, we had to build something that helped track and measure the exercises rehabilitation patients were doing. We decided to create the wearable shown below and use a laptop’s camera to track the body joints of participants and check if they’ve done a rep or not:

<figure>
  <img src="/november-2026-recap/image-5.png" alt="" />
</figure>

When the laptop detected the user completed a rep, it published that data to Convex, but we somehow able to be able to pull that data onto an ESP32. However, Convex only has SDK’s for Rust, JavaScript, TypeScript, etc. and not C++.

That’s how I ended up shipping my own SDK which uses POSIX API’s so the SDK can run on a Real Time Operating System, but it also uses other API’s to be able to work on Mac, Windows, and Linux.

You can check out the code for the SDK <Link href="https://github.com/Github11200/convex-cpp" text="here" />.

## Conclusion

November was a pretty fun month of building and shipping a fair bit of code. If you have any questions or feedback about the projects then feel free to reach out!
