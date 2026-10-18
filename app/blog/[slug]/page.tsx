import "./page.css";
import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPosts, getPost } from "@/lib/blog";
import { renderPostBody } from "@/lib/postRender";

// Dynamic rendering: each post is read from /content/blog/<slug>.md on request.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, images: post.cover ? [post.cover] : [], type: "article" },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const all = await getAllPosts();
  const i = all.findIndex((p) => p.slug === post.slug);
  const newer = i > 0 ? all[i - 1] : null;
  const older = i >= 0 && i < all.length - 1 ? all[i + 1] : null;
  const bodyHtml = renderPostBody(post.body);
  return (
<div className="elementor elementor-378" data-elementor-type="wp-post">{" "}<div className="elementor-element elementor-element-6b01e5c e-flex e-con-boxed e-con e-parent">{" "}<div className="e-con-inner">{" "}<div className="elementor-element elementor-element-6ce9c68 e-flex e-con-boxed e-con e-child" data-settings={"{\"background_background\": \"classic\"}"}>{" "}<div className="e-con-inner">{" "}<div className="elementor-element elementor-element-551d7b50 elementor-widget__width-initial elementor-invisible elementor-widget elementor-widget-gum_heading" data-settings={"{\"_animation\": \"fadeIn\"}"}>{" "}<div className="elementor-widget-container">{" "}<div className="gum-widget-title"><h2 className="section-main-title size-default">{post.title}</h2></div>{" "}</div>{" "}</div>{" "}<div className="elementor-element elementor-element-4951b4fa elementor-post-meta-divider-text elementor-invisible elementor-widget elementor-widget-gum_post_meta" data-settings={"{\"_animation\": \"fadeIn\", \"_animation_delay\": 200}"}>{" "}<div className="elementor-widget-container">{" "}<ul className="posts-meta"><li className="list-meta"><a href="/blog"><i aria-hidden="true" className=""></i><span className="meta-text">{post.author}</span></a></li><li className="meta-divider"><span>{"/"}</span></li><li className="list-meta"><a href="/blog"><i aria-hidden="true" className=""></i><span className="meta-text">{post.dateLabel}</span></a></li><li className="meta-divider"><span>{"/"}</span></li><li className="list-meta"><a href="/blog"><i aria-hidden="true" className=""></i><span className="meta-text">{post.category}</span></a></li></ul>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}<div className="elementor-element elementor-element-1d5058e e-flex e-con-boxed e-con e-parent">{" "}<div className="e-con-inner">{" "}<div className="elementor-element elementor-element-2af08d6 e-flex e-con-boxed e-con e-child">{" "}<div className="e-con-inner">{" "}<div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: bodyHtml }} />{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}{" "}<div className="elementor-element elementor-element-258767c e-con-full e-flex e-con e-child">{" "}<div className="elementor-element elementor-element-34bd060 e-con-full e-flex e-con e-child">{" "}<div className="elementor-element elementor-element-46eaba8 elementor-widget-mobile__width-inherit elementor-widget elementor-widget-text-editor">{" "}<p>{"Post Tags :"}</p>{" "}</div>{" "}<div className="elementor-element elementor-element-9f240d0 elementor-widget-mobile__width-inherit term_list_layout-horizontal elementor-widget elementor-widget-gum_post_term">{" "}<div className="elementor-widget-container">{" "}<ul className="posts-term">{post.tags.map((t, i) => (<Fragment key={t}>{i > 0 && (<li className="term-divider"><span>{","}</span></li>)}<li className="list-term"><a href="/blog"><span className="meta-text">{t}</span></a></li></Fragment>))}</ul>{" "}</div>{" "}</div>{" "}</div>{" "}<div className="elementor-element elementor-element-c2ee3f2 e-con-full e-flex e-con e-child">{" "}<div className="elementor-element elementor-element-0fc7d61 elementor-widget__width-auto elementor-widget-mobile__width-inherit elementor-widget elementor-widget-text-editor">{" "}<p>{"Share :"}</p>{" "}</div>{" "}<div className="elementor-element elementor-element-3e8aa9d elementor-widget__width-auto elementor-widget-mobile__width-inherit elementor-widget elementor-widget-elementskit-social-share">{" "}<div className="elementor-widget-container">{" "}<div className="ekit-wid-con">{" "}<ul className="ekit_socialshare">{" "}<li className="elementor-repeater-item-a14f26e" data-social="facebook">{" "}<div className="facebook">{" "}<button aria-label="Share on Fb" type="button">{" "}<i aria-hidden="true" className="icon icon-facebook"></i>{" "}</button>{" "}</div>{" "}</li>{" "}<li className="elementor-repeater-item-55ea23a" data-social="twitter">{" "}<div className="twitter">{" "}<button aria-label="Share on Tw" type="button">{" "}<i aria-hidden="true" className="icon icon-twitter"></i>{" "}</button>{" "}</div>{" "}</li>{" "}<li className="elementor-repeater-item-5daf535" data-social="linkedin">{" "}<div className="linkedin">{" "}<button aria-label="Share on Ln" type="button">{" "}<i aria-hidden="true" className="icon icon-linkedin"></i>{" "}</button>{" "}</div>{" "}</li>{" "}</ul>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>{" "}<div className="elementor-element elementor-element-4f933b5 e-flex e-con-boxed e-con e-parent">{" "}<div className="e-con-inner">{" "}<div className="elementor-element elementor-element-46bc016 e-grid e-con-full e-con e-child" data-settings={"{\"background_background\": \"classic\"}"}>{" "}<div className="elementor-element elementor-element-a7bff94 e-con-full e-flex e-con e-child" data-settings={"{\"background_background\": \"classic\"}"}>{newer && (<div className="elementor-element elementor-element-202eead elementor-widget elementor-widget-gum_post_adjacent"><div className="elementor-widget-container"><a className="adjacent-post prev" href={`/blog/${newer.slug}`}>{"Previous Post"}</a></div></div>)}</div>{" "}<div className="elementor-element elementor-element-f1e73d3 e-con-full e-flex e-con e-child" data-settings={"{\"background_background\": \"classic\"}"}>{older && (<div className="elementor-element elementor-element-202eead elementor-widget elementor-widget-gum_post_adjacent"><div className="elementor-widget-container"><a className="adjacent-post next" href={`/blog/${older.slug}`}>{"Next Post"}</a></div></div>)}</div>{" "}</div>{" "}</div>{" "}</div>{" "}</div>
  );
}
